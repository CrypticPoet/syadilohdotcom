import { test, type TestContext } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { execFileSync } from "node:child_process";
import sharp from "sharp";
import probe from "@ffprobe-installer/ffprobe";
import { brief, samples, requestSchema } from "../src/lib/social/brief";
import { makeImage } from "../src/lib/social/generation";
import { render } from "../src/lib/social/render";
import { localPilot } from "../src/lib/social/access";
import { openStudio, Conflict, command } from "../src/lib/social/store";
import { createHash, randomBytes } from "node:crypto";
import { identity, login, cookieName } from "../src/lib/social/access";
import { findGuides, catalogue } from "../src/lib/social/guides";
function temp(t: TestContext) {
  const dir = mkdtempSync(join(tmpdir(), "syadiloh-studio-"));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  return dir;
}

test("local pilot requires opt-in, loopback and same-origin writes", (t) => {
  const old = process.env.SOCIAL_PILOT;
  t.after(() => {
    if (old === undefined) delete process.env.SOCIAL_PILOT;
    else process.env.SOCIAL_PILOT = old;
  });
  const h = new Headers({
    host: "localhost:3120",
    origin: "http://localhost:3120",
    "content-type": "application/json",
  });
  delete process.env.SOCIAL_PILOT;
  assert.equal(localPilot(h), false);
  process.env.SOCIAL_PILOT = "local";
  assert.equal(localPilot(h, true), true);
  h.set("origin", "https://example.org");
  assert.equal(localPilot(h, true), false);
  h.set("host", "localhost.example.org");
  assert.equal(localPilot(h), false);
});

test("source and layout remain bound to the selected guide", () => {
  const spec = brief({ ...samples[0], prompt: "blue evening at the Pantheon" });
  assert.equal(spec.shots[0].scene, "pantheon");
  assert.equal(spec.brand, "syadiloh");
  assert.ok(spec.facts.some((s) => s.includes("Pantheon")));
  const route = brief({ ...samples[3], prompt: "Blue train in Paris" });
  assert.equal(route.shots[0].scene, "rail");
  assert.equal(route.shots[0].palette, "lagoon");
  assert.match(
    route.captions.facebook,
    /sthgilf\.com\/flights\/from\/london\/to\/paris/,
  );
  assert.ok(!route.captions.instagram.includes("https:"));
  assert.equal(
    requestSchema.safeParse({ ...samples[0], headline: "<svg/>" }).success,
    false,
  );
  assert.equal(command.safeParse({ action: "publish" }).success, false);
});

test("every pilot creative explains planning and booking support on the correct site", () => {
  for (const input of samples) {
    const post = brief(input);
    const url = new URL(post.link);
    assert.equal(url.hostname, "www." + post.brand + ".com");
    assert.equal(
      url.hash,
      input.guide === "rome" ? "#request-itinerary" : "#flight-planner",
    );
    assert.equal(post.footer, post.brand + ".com");
    assert.ok(post.captions.facebook.endsWith(post.link));
    assert.match(post.captions.instagram, /bio/);
    const overlays =
      post.shots.map((shot) => shot.title + " " + shot.label).join(" ") +
      (input.format === "image" ? " " + post.bookingMessage : "");
    for (const text of [...Object.values(post.captions), overlays]) {
      assert.match(text, /Smart Mode/);
      assert.match(
        text,
        /book (your flight )?(with|through) (us|a concierge)/i,
      );
      assert.match(text, /concierge/i);
      assert.match(text, /stays? in touch/);
    }
  }
});

test("seed is idempotent, jobs exclusive, approvals bound to current version and targets", (t) => {
  const dir = temp(t);
  const a = openStudio(dir),
    b = openStudio(dir);
  try {
    a.seed();
    b.seed();
    assert.equal(a.list().posts.length, 6);
    for (const guide of ["rome", "paris"]) {
      const formats = a
        .list()
        .posts.filter((p) => p.brief.input.guide === guide)
        .map((p) => p.brief.input.format);
      assert.deepEqual(formats.sort(), ["image", "image", "video"]);
    }
    const job = a.claim()!;
    assert.notEqual(job.id, b.claim()!.id);
    const id = job.id;
    assert.throws(
      () =>
        a.run({
          action: "approve",
          id,
          version: job.version,
          targets: ["instagram"],
        }),
      Conflict,
    );
    const p = a.complete(job)!;
    const edit = b.run({
      action: "edit",
      id,
      version: p.version,
      captions: { instagram: "Draft", facebook: "Example" },
    });
    assert.throws(
      () =>
        a.run({
          action: "approve",
          id,
          version: p.version,
          targets: ["facebook"],
        }),
      Conflict,
    );
    const approved = a.run({
      action: "approve",
      id,
      version: edit.version,
      targets: ["facebook"],
    });
    assert.deepEqual(b.get(id)!.targets, ["facebook"]);
    assert.throws(
      () =>
        b.run({
          action: "edit",
          id,
          version: approved.version,
          captions: edit.brief.captions,
        }),
      Conflict,
    );
    const reopened = b.run({ action: "reopen", id, version: approved.version });
    assert.deepEqual(reopened.targets, []);
    assert.equal(reopened.mediaVersion, p.mediaVersion);
    b.run({
      action: "changes",
      id,
      version: reopened.version,
      note: "Try a sunset",
    });
  } finally {
    a.close();
    b.close();
  }
  const restored = openStudio(dir);
  try {
    assert.match(restored.list().events[0].action, /Try a sunset/);
  } finally {
    restored.close();
  }
});

test("a render failure can retry without overwriting a newer attempt", (t) => {
  const db = openStudio(temp(t));
  try {
    const { id } = db.run({ action: "create", input: samples[1] });
    const first = db.claim()!;
    const failed = db.complete(first, "failed")!;
    db.run({ action: "retry", id, version: failed.version });
    const next = db.claim()!;
    assert.equal(db.complete(first), undefined);
    assert.equal(db.complete(next)!.mediaVersion, next.version);
  } finally {
    db.close();
  }
});

test("the four image posts are distinct portrait JPEGs", async (t) => {
  const dir = temp(t);
  const hashes = new Set<string>();
  for (const sample of samples.filter((s) => s.format === "image")) {
    await render(brief(sample), dir);
    const file = sharp(join(dir, "preview.jpg"));
    const { width, height, format } = await file.metadata();
    assert.deepEqual([width, height, format], [1080, 1350, "jpeg"]);
    hashes.add((await file.resize(32).raw().toBuffer()).toString("base64"));
  }
  assert.equal(hashes.size, 4);
});

test(
  "encode and probe both complete Reels",
  { skip: !process.env.SOCIAL_TEST_VIDEO },
  async (t) => {
    for (const sample of samples.filter((s) => s.format === "video")) {
      const dir = temp(t);
      const spec = brief(sample);
      assert.equal(new Set(spec.shots.map((s) => s.scene)).size, 4);
      await render(spec, dir);
      const meta = JSON.parse(
        execFileSync(
          probe.path,
          [
            "-v",
            "error",
            "-show_streams",
            "-of",
            "json",
            join(dir, "reel.mp4"),
          ],
          { encoding: "utf8" },
        ),
      );
      assert.equal(meta.streams.length, 1);
      const stream = meta.streams[0];
      assert.deepEqual(
        [
          stream.width,
          stream.height,
          stream.codec_name,
          stream.pix_fmt,
          Number(stream.duration),
          Number(stream.nb_frames),
        ],
        [1080, 1920, "h264", "yuv420p", 16, 480],
      );
    }
  },
);

function env(t: TestContext, values: Record<string, string>) {
  for (const [k, v] of Object.entries(values)) {
    const old = process.env[k];
    t.after(() => {
      if (old === undefined) delete process.env[k];
      else process.env[k] = old;
    });
    process.env[k] = v;
  }
}

test("hosted access checks the admin key, expiry, origin and revocation", (t) => {
  const key = randomBytes(32).toString("base64url");
  const origin = "https://studio.example";
  env(t, {
    SOCIAL_PILOT: "hosted",
    SOCIAL_DATABASE_URL: "unused",
    SOCIAL_ORIGIN: origin,
    SOCIAL_ADMINS: JSON.stringify({
      editor: createHash("sha256").update(key).digest("hex"),
    }),
    SOCIAL_SESSION_SECRET: randomBytes(32).toString("hex"),
  });
  const h = new Headers({
    host: "studio.example",
    origin,
    "content-type": "application/json",
  });
  assert.equal(identity(h), undefined);
  assert.equal(login(randomBytes(32).toString("base64url")), undefined);
  const token = login(key)!;
  h.set("cookie", cookieName + "=" + token);
  assert.equal(identity(h, true), "editor");
  h.set("origin", "https://elsewhere.example");
  assert.equal(identity(h, true), undefined);
  h.set("cookie", cookieName + "=1." + token.split(".")[1]);
  assert.equal(identity(h), undefined);
  h.set("cookie", cookieName + "=" + token);
  process.env.SOCIAL_ADMINS = "{}";
  assert.equal(identity(h), undefined);
});

test("guide search and storyboards reflect the selected subject and prompt order", () => {
  assert.equal(findGuides("LHR cdg", [])[0].id, "paris");
  assert.ok(findGuides("rome 4 days", []).some((x) => x.id === "rome"));
  for (const guide of catalogue) {
    const b = brief({
      ...samples[1],
      headline: "",
      guide: guide.id,
      prompt: "a slow morning",
    });
    assert.equal(b.brand, guide.brand);
    assert.equal(new URL(b.link).pathname, guide.path);
    assert.equal(new Set(b.shots.map((x) => x.scene)).size, 4);
    assert.ok(b.shots.every((s) => s.scene && s.title));
  }
  const input = {
    ...samples[4],
    headline: "",
    prompt: "Lilac streets of Rome and an evening at Castel d'Angelo",
  };
  const b = brief(input);
  assert.deepEqual(
    b.shots.map((x) => x.scene),
    ["street", "pantheon", "river", "castle"],
  );
  assert.ok(b.shots.every((s) => s.palette === "lilac"));
  assert.equal(
    brief({ ...input, prompt: "Castel Sant’Angelo then streets" }).shots[0]
      .scene,
    "castle",
  );
});

test("a known guide URL and blank prompt queue both media without an admin credit limit", (t) => {
  const s = openStudio(temp(t));
  t.after(() => s.close());
  const input = requestSchema.parse({
    guide: "",
    format: "video",
    guideUrl:
      "https://syadiloh.com/itineraries/italy/rome/4-days?utm_source=ig",
  });
  assert.throws(
    () =>
      s.run({
        action: "create",
        input: {
          ...input,
          guideUrl: "https://example.com/itineraries/italy/rome/4-days",
        },
      }),
    Conflict,
  );
  for (let i = 0; i < 8; i++)
    assert.equal(s.run({ action: "create", input }).pipeline, "remotion");
  const job = s.claim()!;
  assert.equal(job.brief.input.guide, "rome");
  assert.equal(job.brief.input.prompt, "");
  s.complete(job, "Rate limited", undefined, "Provider quota exhausted");
  assert.equal(s.list().generationNotice, "Provider quota exhausted");
});

test("private guides require a distinct publication approval bound to their content", (t) => {
  env(t, { SOCIAL_PUBLISH: "1" });
  const s = openStudio(temp(t));
  t.after(() => s.close());
  const first = s.saveGuide({
    action: "saveGuide",
    guide: {
      brand: "syadiloh",
      title: "Lisbon at sunset",
      subject: "Lisbon",
      summary: "Spend a weekend exploring Lisbon.",
      body: "Begin at a café. Spend the day walking the hills and stop for dinner overlooking the river.",
    },
  });
  const g = s.saveGuide({
    action: "saveGuide",
    id: first.id,
    hash: first.hash,
    guide: { ...first, body: first.body!, title: "Lisbon on foot" },
  });
  assert.throws(() => s.approveGuide(g.id, first.hash), Conflict);
  const input = { ...samples[0], guide: g.id, headline: "", prompt: "city" };
  s.run({ action: "create", input });
  const post = s.complete(s.claim()!)!;
  const approve = {
    action: "approve" as const,
    id: post.id,
    version: post.version,
    targets: ["facebook" as const],
  };
  assert.throws(() => s.run(approve), Conflict);
  assert.equal(s.approveGuide(g.id, g.hash).status, "published");
  assert.equal(s.run(approve).status, "approved");
  assert.equal(new URL(post.brief.link).pathname, g.path);
});

test("image cache reuses a generated scene and separates a changed direction", async (t) => {
  const dir = temp(t);
  const image = await sharp({
    create: { width: 12, height: 8, channels: 3, background: "#12ae54" },
  })
    .png()
    .toBuffer();
  const provider = { name: "fixture", generate: t.mock.fn(async () => image) };
  const one = await makeImage("Pines at golden hour", dir, provider);
  assert.deepEqual(await makeImage("Pines at golden hour", dir, provider), one);
  await makeImage("Rain reflected in an alley", dir, provider);
  assert.equal(provider.generate.mock.callCount(), 2);
  await makeImage("Pines at golden hour", dir, provider, "scene-revision");
  assert.equal(provider.generate.mock.callCount(), 3);
  assert.deepEqual(await makeImage("Pines at golden hour", dir, provider), one);
});
