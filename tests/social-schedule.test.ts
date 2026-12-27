import test from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, rmSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { catalogue } from "../src/lib/social/guides";
import { samples, type Draft } from "../src/lib/social/brief";
import { dailyGuides } from "../src/lib/social/schedule";
import {
  queuePage,
  queuePageSize,
  queueView,
} from "../src/lib/social/queue-view";
import { openStudio } from "../src/lib/social/store";

test("daily schedule queues two drafts per brand once per UTC day and leaves manual creation open", (t) => {
  const dir = mkdtempSync(join(tmpdir(), "social-schedule-"));
  const db = openStudio(dir);
  t.after(() => {
    db.close();
    rmSync(dir, { recursive: true, force: true });
  });
  const manual = db.run({ action: "create", input: samples[0] });
  const first = db.scheduleDaily(new Date("2026-12-27T08:15:00Z"));
  assert.equal(first.queued.length, 4);
  const ids = new Set(first.queued.map((p) => p.brief.input.guide));
  assert.equal(ids.size, 4);
  assert.ok(!ids.has(manual.brief.input.guide));
  for (const brand of ["syadiloh", "sthgilf"])
    assert.equal(first.queued.filter((p) => p.brief.brand === brand).length, 2);
  assert.ok(
    first.queued.every(
      (p) =>
        p.status === "queued" &&
        p.targets.length === 0 &&
        p.scheduledDay === "2026-12-27",
    ),
  );
  assert.ok(
    db.scheduleDaily(new Date("2026-12-27T08:45:00Z")).alreadyScheduled,
  );
  assert.equal(db.list().posts.length, 5);
  const repeat = db.run({
    action: "create",
    input: first.queued[0].brief.input,
  });
  assert.equal(repeat.brief.input.guide, first.queued[0].brief.input.guide);
  const next = db.scheduleDaily(new Date("2026-12-28T08:00:00Z"));
  assert.equal(next.queued.length, 4);
  assert.ok(next.queued.every((p) => !ids.has(p.brief.input.guide)));
});

test("uncovered guides take priority over repeats, including newly published studio guides", () => {
  const known = catalogue.filter((g) => g.brand === "syadiloh").slice(0, 4);
  const posts = known.map(
    (g, i) => ({ created: i + 1, brief: { input: { guide: g.id } } }) as Draft,
  );
  const published = {
    ...known[0],
    id: "new-guide",
    path: "/guides/new-guide",
    status: "published" as const,
  };
  const privateDraft = {
    ...published,
    id: "private-guide",
    status: "draft" as const,
  };
  assert.deepEqual(
    dailyGuides(known, posts.slice(0, 2), "syadiloh")
      .map((g) => g.id)
      .sort(),
    known
      .slice(2)
      .map((g) => g.id)
      .sort(),
  );
  assert.deepEqual(
    dailyGuides(known, posts, "syadiloh").map((g) => g.id),
    known.slice(0, 2).map((g) => g.id),
  );
  assert.deepEqual(
    dailyGuides([...known, published, privateDraft], posts, "syadiloh").map(
      (g) => g.id,
    ),
    [published.id, known[0].id],
  );
});

test("queue pages cover older drafts and apply filters before pagination", () => {
  const posts = Array.from({ length: 160 }, (_, i) => ({
    id: String(i),
    status: i % 3 ? "review" : "approved",
    pipeline: "remotion",
    brief: {
      brand: i % 2 ? "syadiloh" : "sthgilf",
      input: { format: "video" },
    },
  })) as Draft[];
  const filtered = posts.filter(
    (p) => p.status === "review" && p.brief.brand === "syadiloh",
  );
  const first = queuePage(
    posts,
    queueView.parse({ status: "review", brand: "syadiloh", format: "image" }),
  );
  const next = queuePage(
    posts,
    queueView.parse({
      status: "review",
      brand: "syadiloh",
      format: "image",
      page: "1",
    }),
  );
  assert.ok(first.posts.length <= queuePageSize);
  assert.deepEqual([...first.posts, ...next.posts], filtered);
  const last = queuePage(posts, queueView.parse({ page: "999" }));
  assert.equal(last.page, 4);
  assert.equal(last.posts.at(-1)?.id, "159");
});
