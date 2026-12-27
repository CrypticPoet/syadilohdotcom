import { createHash } from "node:crypto";
import { catalogue, editorial, guideByUrl, type Guide } from "./guides";
import { dailyGuides, scheduledBrief, socialBrands } from "./schedule";
import { queuePage, type QueueView } from "./queue-view";
import type { Campaign } from "./storyboard";
import type { Activity, RequestSpec } from "./brief";
import { mkdirSync } from "node:fs";
import { join, resolve } from "node:path";
import { randomUUID } from "node:crypto";
import { z } from "zod";
import {
  brief,
  requestSchema,
  samples,
  type Draft,
  type StudioData,
} from "./brief";

export const pilotDir = resolve(process.env.SOCIAL_DATA_DIR || ".social-pilot");
export const mediaDir = (id: string, version: number) =>
  join(pilotDir, "media", id, String(version));
const captions = z.object({
  instagram: z.string().trim().min(1).max(2200),
  facebook: z.string().trim().min(1).max(2200),
});
export const command = z.discriminatedUnion("action", [
  z.object({ action: z.literal("create"), input: requestSchema }),
  z.object({
    action: z.literal("approve"),
    id: z.uuid(),
    version: z.int(),
    targets: z
      .array(z.enum(["instagram", "facebook"]))
      .min(1)
      .max(2),
  }),
  z.object({
    action: z.literal("edit"),
    id: z.uuid(),
    version: z.int(),
    captions,
  }),
  z.object({
    action: z.literal("changes"),
    id: z.uuid(),
    version: z.int(),
    note: z.string().trim().min(1).max(500),
  }),
  z.object({ action: z.literal("reopen"), id: z.uuid(), version: z.int() }),
  z.object({ action: z.literal("retry"), id: z.uuid(), version: z.int() }),
  z.object({
    action: z.literal("regenerateScene"),
    id: z.uuid(),
    version: z.int(),
    scene: z.int().min(1).max(4),
  }),
]);
export class Conflict extends Error {}

export class Limit extends Error {}

export const guideCommand = z.discriminatedUnion("action", [
  z.object({
    action: z.literal("saveGuide"),
    guide: editorial,
    id: z.uuid().optional(),
    hash: z.string().optional(),
  }),
  z.object({
    action: z.literal("publishGuide"),
    id: z.uuid(),
    hash: z.string().length(64),
    approve: z.literal(true),
  }),
]);
export type State = {
  posts: Draft[];
  events: Activity[];
  guides: Guide[];
  generationNotice?: { message: string; day: string };
  lastScheduledDay?: string;
};
export type Db = {
  read: <T>(fn: (state: State) => T) => T;
  write: <T>(fn: (state: State) => T) => T;
  close: () => void;
};
export const initialState = (): State => ({
  posts: [],
  events: [],
  guides: [],
});
export function publishers() {
  if (process.env.SOCIAL_PUBLISH !== "1") return [];
  return [
    "syadiloh",
    ...(process.env.STHGILF_PUBLISH_URL && process.env.STHGILF_PUBLISH_TOKEN
      ? ["sthgilf"]
      : []),
  ];
}
const today = () => new Date().toISOString().slice(0, 10);
export function studio(db: Db, admin = "local") {
  function record(s: State, id: string, title: string, action: string) {
    s.events.unshift({
      id,
      title,
      action: action + " · " + admin,
      time: Date.now(),
    });
    s.events.length = Math.min(s.events.length, 200);
  }
  function save(s: State, p: Draft, action: string) {
    p.updated = Date.now();
    p.version++;
    record(s, p.id, p.brief.title, action);
    return structuredClone(p);
  }
  function add(
    s: State,
    input: RequestSpec,
    demo = false,
    scheduledDay?: string,
  ) {
    if (!demo) {
      const guide = input.guideUrl
        ? guideByUrl(input.guideUrl, s.guides)
        : [...catalogue, ...s.guides].find((g) => g.id === input.guide);
      if (!guide)
        throw new Conflict("Use an existing Syadiloh or Sthgilf guide URL.");
      input = {
        ...input,
        guide: guide.id,
        format: "video",
        customArt: undefined,
      };
    }
    const p: Draft = {
      pipeline: demo ? undefined : "remotion",
      scheduledDay,
      id: randomUUID(),
      created: Date.now(),
      mediaVersion: 0,
      updated: 0,
      version: 0,
      status: "queued",
      brief: brief(input, s.guides),
      note: "",
      targets: [],
    };
    s.posts.unshift(p);
    return save(
      s,
      p,
      scheduledDay ? "Scheduled for rendering" : "Queued for rendering",
    );
  }
  function list(view?: QueueView): StudioData {
    return db.read((s) => ({
      ...(view
        ? queuePage(s.posts, view)
        : { posts: s.posts, page: 0, pageCount: 1 }),
      linkedGuideIds: [...new Set(s.posts.map((p) => p.brief.input.guide))],
      reviewCount: s.posts.filter((p) => p.status !== "approved").length,
      pending: s.posts.some(
        (p) => p.status === "queued" || p.status === "rendering",
      ),
      events: s.events,
      guides: s.guides,
      admin,
      generationNotice:
        s.generationNotice?.day === today()
          ? s.generationNotice.message
          : undefined,
      publishers: publishers(),
    }));
  }
  function saveGuide(
    cmd: Extract<z.infer<typeof guideCommand>, { action: "saveGuide" }>,
  ) {
    return db.write((s) => {
      const existing = s.guides.find((g) => g.id === cmd.id);
      if (
        cmd.id &&
        (!existing ||
          existing.status !== "draft" ||
          existing.hash !== cmd.hash ||
          s.posts.some((p) => p.brief.input.guide === cmd.id))
      )
        throw new Conflict(
          "Only unlinked private drafts can be edited. Create a new guide for this revision.",
        );
      if (!existing && s.guides.length >= 60)
        throw new Limit("Pilot guide storage limit reached.");
      const id = cmd.id ?? randomUUID();
      const slug =
        cmd.guide.title
          .normalize("NFD")
          .replace(/[\u0300-\u036f]/g, "")
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, "-")
          .slice(0, 65)
          .replace(/^-|-$/g, "") || "trip";
      const g: Guide = {
        ...cmd.guide,
        id,
        path: "/guides/" + slug + "-" + id.slice(0, 8),
        hash: createHash("sha256")
          .update(JSON.stringify(cmd.guide))
          .digest("hex"),
        author: admin,
        status: "draft",
      };
      if (existing) Object.assign(existing, g);
      else s.guides.unshift(g);
      record(s, id, g.title, "Saved private guide");
      return g;
    });
  }
  function approveGuide(id: string, hash: string, finish = false) {
    return db.write((s) => {
      const g = s.guides.find((x) => x.id === id);
      if (
        !g ||
        g.hash !== hash ||
        g.status === "published" ||
        !publishers().includes(g.brand)
      )
        throw new Conflict("Guide unavailable or publication disabled.");
      if (finish && g.status !== "publishing")
        throw new Conflict("Review this guide again.");
      g.publishedBy = admin;
      g.status = finish || g.brand === "syadiloh" ? "published" : "publishing";
      record(
        s,
        g.id,
        g.title,
        g.status === "published"
          ? "Published guide"
          : "Approved guide for delivery",
      );
      return g;
    });
  }
  function run(cmd: z.infer<typeof command>) {
    return db.write((s) => {
      if (cmd.action === "create") {
        return add(s, cmd.input);
      }
      const p = s.posts.find((x) => x.id === cmd.id);
      if (!p || p.version !== cmd.version)
        throw new Conflict("This draft changed. Review the latest version.");
      if (
        cmd.action === "reopen" &&
        ["approved", "changes"].includes(p.status)
      ) {
        p.status = "review";
        p.targets = [];
        p.note = "";
        return save(s, p, "Returned to review");
      }
      if (
        cmd.action === "retry" &&
        (p.status === "failed" ||
          (p.status === "review" && !!p.campaign?.fallbackScenes.length))
      ) {
        p.status = "queued";
        p.note = "";
        return save(s, p, "Retry queued");
      }
      if (p.status !== "review")
        throw new Conflict("Reopen this draft before making changes.");
      if (cmd.action === "regenerateScene") {
        if (
          !p.campaign ||
          (cmd.scene === 4 && !p.campaign.storyboard.heroPrompt)
        )
          throw new Conflict("This scene is unavailable.");
        p.imageRevisions = { ...p.imageRevisions, [cmd.scene]: randomUUID() };
        p.status = "queued";
        p.note = "";
        return save(s, p, "Queued new artwork for scene " + cmd.scene);
      }
      if (cmd.action === "edit") {
        p.brief.captions = cmd.captions;
        return save(s, p, "Edited captions");
      }
      if (cmd.action === "approve") {
        const g = s.guides.find((x) => x.id === p.brief.input.guide);
        if (g && (g.status !== "published" || g.hash !== p.brief.hash))
          throw new Conflict(
            "Publish the linked guide before approving this post.",
          );
        p.status = "approved";
        p.targets = [...new Set(cmd.targets)];
        return save(s, p, "Approved for " + p.targets.join(" + "));
      }
      if (cmd.action === "changes") {
        p.status = "changes";
        p.note = cmd.note;
        return save(s, p, "Changes requested · " + p.note);
      }
      throw new Conflict("Action unavailable");
    });
  }
  function scheduleDaily(at = new Date()) {
    const day = at.toISOString().slice(0, 10);
    return db.write((s) => {
      if (s.lastScheduledDay && s.lastScheduledDay >= day) {
        return { day, queued: [], alreadyScheduled: true };
      }
      const guides = [...catalogue, ...s.guides];
      const selection = socialBrands.flatMap((brand) =>
        dailyGuides(guides, s.posts, brand),
      );
      const used = new Set(s.posts.map((p) => p.brief.input.guide));
      const queued = selection.map((g) =>
        add(s, scheduledBrief(g, day, used.has(g.id)), false, day),
      );
      s.lastScheduledDay = day;
      return { day, queued, alreadyScheduled: false };
    });
  }
  function claim() {
    return db.write((s) => {
      const p = s.posts
        .slice()
        .reverse()
        .find(
          (p) =>
            p.status === "queued" ||
            (p.status === "rendering" && p.updated < Date.now() - 900000),
        );
      if (!p) return;
      p.status = "rendering";
      return save(s, p, "Rendering started");
    });
  }
  function complete(
    job: Draft,
    error?: string,
    campaign?: Campaign,
    quotaNotice?: string,
  ) {
    return db.write((s) => {
      const p = s.posts.find((x) => x.id === job.id);
      if (!p || p.version !== job.version || p.status !== "rendering") return;
      const notice = quotaNotice || campaign?.quotaNotice;
      if (notice) s.generationNotice = { message: notice, day: today() };
      if (campaign) p.campaign = campaign;
      p.status = error ? "failed" : "review";
      p.note =
        error ||
        (campaign?.fallbackScenes.length
          ? "Used preset artwork for scene " +
            campaign.fallbackScenes.join(", ") +
            ". Retry to replace it with generated artwork."
          : "");
      p.mediaVersion = job.version;
      return save(s, p, error ? "Render failed" : "Ready for review");
    });
  }
  function seed() {
    db.write((s) => {
      if (!s.posts.length)
        for (const input of [...samples].reverse()) add(s, input, true);
    });
  }
  return {
    list,
    run,
    scheduleDaily,
    claim,
    complete,
    seed,
    saveGuide,
    approveGuide,
    get: (id: string) => db.read((s) => s.posts.find((p) => p.id === id)),
    close: db.close,
  };
}
export function openStudio(dir = pilotDir, admin = "local") {
  const sqlite = process.getBuiltinModule("node:sqlite");
  if (!sqlite) throw Error("Node.js 22.13+ is required.");
  mkdirSync(dir, { recursive: true, mode: 0o700 });
  const db = new sqlite.DatabaseSync(join(dir, "studio.sqlite"));
  db.exec(`PRAGMA busy_timeout=5000; PRAGMA journal_mode=WAL;
 CREATE TABLE IF NOT EXISTS studio_state(id INTEGER PRIMARY KEY, data TEXT NOT NULL);
 CREATE TABLE IF NOT EXISTS posts(id TEXT PRIMARY KEY,data TEXT NOT NULL);
 CREATE TABLE IF NOT EXISTS events(post_id TEXT,action TEXT,time INTEGER,snapshot TEXT);`);
  function load(): State {
    const row = db.prepare("SELECT data FROM studio_state WHERE id=1").get();
    if (row) return JSON.parse(String(row.data));
    const s = initialState();
    s.posts = db
      .prepare(
        "SELECT data FROM posts ORDER BY json_extract(data,'$.created') DESC,rowid DESC",
      )
      .all()
      .map((r) => JSON.parse(String(r.data)));
    s.events = db
      .prepare(
        "SELECT post_id,action,time,json_extract(snapshot,'$.brief.title') AS title FROM events ORDER BY rowid DESC LIMIT 200",
      )
      .all()
      .map((r) => ({
        id: String(r.post_id),
        action: String(r.action),
        time: Number(r.time),
        title: String(r.title),
      }));
    return s;
  }
  return studio(
    {
      read: (fn) => fn(load()),
      write: (fn) => {
        db.exec("BEGIN IMMEDIATE");
        try {
          const s = load();
          const before = JSON.stringify(s);
          const result = fn(s);
          const data = JSON.stringify(s);
          if (before !== data)
            db.prepare(
              "INSERT INTO studio_state VALUES(1,?) ON CONFLICT(id) DO UPDATE SET data=excluded.data",
            ).run(data);
          db.exec("COMMIT");
          return result;
        } catch (e) {
          db.exec("ROLLBACK");
          throw e;
        }
      },
      close: () => db.close(),
    },
    admin,
  );
}
