import postgres from "postgres";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { openStudio, studio, mediaDir, Limit, type State } from "./store";
import type { Draft } from "./brief";

let client: ReturnType<typeof postgres> | undefined;
export function hosted() {
  return process.env.SOCIAL_PILOT === "hosted";
}
export function database() {
  const url = process.env.SOCIAL_DATABASE_URL;
  if (!url) throw Error("Missing SOCIAL_DATABASE_URL");
  return (client ??= postgres(url, {
    prepare: false,
    max: 2,
    idle_timeout: 10,
    connect_timeout: 10,
  }));
}
type Store = ReturnType<typeof studio>;
export async function withStudio<T>(
  admin: string,
  work: (store: Store) => T,
  write = false,
): Promise<T> {
  if (!hosted()) {
    if (process.env.VERCEL) throw Error("Local studio disabled on Vercel");
    const store = openStudio(undefined, admin);
    try {
      return work(store);
    } finally {
      store.close();
    }
  }
  const sql = database();
  function execute(data: string) {
    const state: State = JSON.parse(data);
    const store = studio(
      {
        read: (fn) => fn(state),
        write: (fn) => {
          if (!write) throw Error("Read-only transaction");
          return fn(state);
        },
        close: () => {},
      },
      admin,
    );
    return { result: work(store), state };
  }
  if (!write) {
    const [row] = await sql`SELECT data FROM social_state WHERE id=1`;
    return execute(row.data).result;
  }
  const outcome = await sql.begin(async (tx) => {
    const [row] = await tx`SELECT data FROM social_state WHERE id=1 FOR UPDATE`;
    const { state, result } = execute(row.data);
    const data = JSON.stringify(state);
    if (data !== row.data) {
      const due = Math.min(
        ...state.posts.map((p) =>
          p.status === "queued"
            ? 0
            : p.status === "rendering"
              ? p.updated + 900001
              : Infinity,
        ),
      );
      await tx`UPDATE social_state SET data=${data}, due=${Number.isFinite(due) ? due : null} WHERE id=1`;
    }
    return { result };
  });
  return outcome.result as T;
}
export async function ready() {
  if (!hosted()) return true;
  const sql = database();
  const [row] =
    await sql`SELECT due FROM social_state WHERE id=1 AND due<=${Date.now()}`;
  return !!row;
}
export async function loadMedia(id: string, version: number, file: string) {
  if (!hosted())
    return readFile(join(mediaDir(id, version), file)).catch(() => null);
  const sql = database();
  const [row] =
    await sql`SELECT bytes FROM social_media WHERE post_id=${id} AND version=${version} AND name=${file}`;
  return row?.bytes as Buffer | undefined;
}
export async function uploadMedia(job: Draft, dir: string) {
  if (!hosted()) return;
  const files =
    job.brief.input.format === "video"
      ? ["preview.jpg", "reel.mp4", ...(job.pipeline ? ["promo.png"] : [])]
      : ["preview.jpg"];
  const sql = database();
  await sql.begin(async (tx) => {
    await tx`SELECT id FROM social_state WHERE id=1 FOR UPDATE`;
    const [r] =
      await tx`SELECT coalesce(sum(octet_length(bytes)),0) AS size FROM social_media`;
    let size = Number(r.size);
    for (const file of files) {
      const bytes = await readFile(join(dir, file));
      size += bytes.length;
      if (bytes.length > 4_000_000 || size > 100_000_000)
        throw new Limit("Pilot storage limit reached. Contact the developer.");
      await tx`INSERT INTO social_media(post_id,version,name,bytes) VALUES (${job.id},${job.version},${file},${bytes})`;
    }
  });
}
