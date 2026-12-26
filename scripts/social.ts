import { spawn } from "node:child_process";
import { setTimeout as sleep } from "node:timers/promises";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import {
  hosted,
  ready,
  withStudio,
  uploadMedia,
  database,
} from "../src/lib/social/hosted";
import { generateCampaign } from "../src/lib/social/pipeline";
import { GenerationError } from "../src/lib/social/generation";
import { Limit, mediaDir, pilotDir } from "../src/lib/social/store";
import { render } from "../src/lib/social/render";

async function main() {
  const mode = process.argv[2];
  if (!["pilot", "worker", "seed", "drain"].includes(mode))
    throw Error("Choose pilot, worker, drain or seed");
  if (mode === "pilot" && hosted())
    throw Error("Use worker mode for hosted queues.");
  if (mode === "seed") await withStudio("worker", (s) => s.seed(), true);
  const server =
    mode === "pilot"
      ? spawn(
          process.execPath,
          [
            require.resolve("next/dist/bin/next"),
            "dev",
            "--webpack",
            "-H",
            "127.0.0.1",
            "-p",
            process.env.SOCIAL_PORT || "3120",
          ],
          {
            stdio: "inherit",
            env: {
              ...process.env,
              SOCIAL_PILOT: "local",
              TRAVEL_DATA_MODE: "snapshot",
            },
          },
        )
      : undefined;
  if (server) {
    server.once("exit", (code) => process.exit(code ?? 1));
    for (const signal of ["SIGINT", "SIGTERM"] as const)
      process.once(signal, () => server.kill(signal));
  }
  const shutdown = new AbortController();
  if (!server) {
    process.once("SIGTERM", () => shutdown.abort());
    process.once("SIGINT", () => shutdown.abort());
  }
  try {
    while (!shutdown.signal.aborted) {
      const job = (await ready())
        ? await withStudio("worker", (s) => s.claim(), true)
        : undefined;
      if (!job) {
        if (mode === "seed" || mode === "drain") break;
        await sleep(hosted() ? 15000 : 1000, undefined, {
          signal: shutdown.signal,
        }).catch((error) => {
          if (!shutdown.signal.aborted) throw error;
        });
        continue;
      }
      console.log("Rendering", job.brief.title, job.id);
      const dir = hosted()
        ? await mkdtemp(join(tmpdir(), "social-"))
        : mediaDir(job.id, job.version);
      try {
        const campaign = job.pipeline
          ? await generateCampaign(
              job,
              await withStudio("worker", (s) => s.list().guides),
              dir,
              process.env.SOCIAL_CACHE_DIR || join(pilotDir, "ai-cache"),
            )
          : undefined;
        if (!job.pipeline) await render(job.brief, dir);
        await uploadMedia(job, dir);
        await withStudio(
          "worker",
          (s) => s.complete(job, undefined, campaign),
          true,
        );
      } catch (error) {
        console.error(
          error instanceof Error
            ? error.message.slice(0, 250)
            : "Rendering failed",
        );
        const message =
          error instanceof Limit ||
          error instanceof GenerationError ||
          (error instanceof Error &&
            /^(Headline|Could not read|The guide page)/.test(error.message))
            ? error.message
            : "Render failed. Check the worker logs and retry.";
        const quotaNotice =
          error instanceof GenerationError && error.quota ? message : undefined;
        await withStudio(
          "worker",
          (s) => s.complete(job, message, undefined, quotaNotice),
          true,
        );
        if (mode === "seed" || mode === "drain") process.exitCode = 1;
      } finally {
        if (hosted()) await rm(dir, { recursive: true, force: true });
      }
    }
  } finally {
    if (hosted()) await database().end();
  }
}
void main();
