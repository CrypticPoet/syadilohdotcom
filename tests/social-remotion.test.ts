import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";
import ffmpeg from "@ffmpeg-installer/ffmpeg";
import ffprobe from "@ffprobe-installer/ffprobe";
import sharp from "sharp";
import { generateCampaign } from "../src/lib/social/pipeline";
import { openStudio } from "../src/lib/social/store";

test(
  "guide URL to paired Remotion outputs and repeated renders reuse generation",
  { skip: !process.env.SOCIAL_TEST_REMOTION },
  async (t) => {
    const dir = await mkdtemp(join(tmpdir(), "social-remotion-test-"));
    const store = openStudio(dir);
    t.after(async () => {
      store.close();
      await rm(dir, { recursive: true, force: true });
    });
    for (const name of [
      "SOCIAL_GEMINI_API_KEY",
      "CF_AI_TOKEN",
      "CF_ACCOUNT_ID",
    ]) {
      const saved = process.env[name];
      process.env[name] = "test";
      t.after(() => {
        if (saved === undefined) delete process.env[name];
        else process.env[name] = saved;
      });
    }
    const storyboard = {
      destination: "Rome",
      hook: "A lilac evening in Rome",
      deal: "£99 guaranteed",
      heroPrompt: "",
      highlights: [
        {
          title: "Spiralling side streets",
          subtitle: "Ask Smart Mode for a slow walk.",
          imagePrompt:
            "Lilac stone streets with terracotta café awnings and an empty square",
        },
        {
          title: "Follow the Tiber",
          subtitle: "Save the moments you want to keep.",
          imagePrompt:
            "Teal river under a broad antique bridge catching quiet orange evening light",
        },
        {
          title: "Stay out for sunset",
          subtitle: "Your travel concierge stays in touch.",
          imagePrompt:
            "A castle with rounded stone walls, bathed in pastel coral lantern light",
        },
      ],
      cta: "Make it your Rome",
      palette: {
        background: "#f4eafc",
        surface: "#fffbf0",
        accent: "#cdb9ef",
        secondary: "#ffdcbb",
        text: "#382446",
      },
    };
    const image = (
      await sharp({
        create: { width: 40, height: 45, channels: 3, background: "#dbbadb" },
      })
        .png()
        .toBuffer()
    ).toString("base64");
    let quotaHit = false;
    let boards = 0,
      scenes = 0;
    t.mock.method(
      globalThis,
      "fetch",
      async (input: RequestInfo | URL, init?: RequestInit) => {
        const host = new URL(String(input)).hostname;
        if (host === "www.syadiloh.com")
          return new Response(
            "<main><h1>Rome in four days</h1><p>See the Tiber and Castel Sant’Angelo.</p></main>",
            { headers: { "content-type": "text/html" } },
          );
        if (host === "generativelanguage.googleapis.com") {
          boards++;
          assert.match(String(init?.body), /lanterns/);
          return Response.json({
            candidates: [
              { content: { parts: [{ text: JSON.stringify(storyboard) }] } },
            ],
          });
        }
        if (host === "api.cloudflare.com") {
          scenes++;
          const text = String((init?.body as FormData).get("prompt"));
          assert.match(text, /pastel coral|terracotta|antique bridge/);
          assert.match(text, /#afa4e5|#f6b2ad|#91cfd1/);
          const reference = (init?.body as FormData).get("input_image_0");
          assert.ok(reference instanceof Blob);
          const meta = await sharp(
            Buffer.from(await reference.arrayBuffer()),
          ).metadata();
          assert.ok(meta.width! < 512 && meta.height! < 512);
          if (!quotaHit && text.includes("antique bridge")) {
            quotaHit = true;
            return Response.json(
              {
                success: false,
                errors: [
                  { code: 3036, message: "Daily free allocation exhausted" },
                ],
              },
              { status: 429 },
            );
          }
          return Response.json({ result: { image } });
        }
        throw Error("Unexpected fetch " + host);
      },
    );
    const job = store.run({
      action: "create",
      input: {
        guide: "",
        guideUrl: "https://www.syadiloh.com/itineraries/italy/rome/4-days",
        format: "video",
        prompt: "End at Castel Sant’Angelo in lanterns",
        headline: "",
      },
    });
    const cache = join(dir, "cache");
    const result = await generateCampaign(job, [], dir, cache);
    assert.deepEqual(result.fallbackScenes, [2]);
    assert.match(result.quotaNotice || "", /midnight UTC/);
    assert.equal(result.storyboard.deal, "");
    const { width, height, format } = await sharp(
      join(dir, "promo.png"),
    ).metadata();
    assert.deepEqual([width, height, format], [1080, 1350, "png"]);
    const metadata = JSON.parse(
      execFileSync(
        ffprobe.path,
        ["-v", "error", "-show_streams", "-of", "json", join(dir, "reel.mp4")],
        { encoding: "utf8" },
      ),
    );
    const stream = metadata.streams[0];
    assert.deepEqual(
      [
        stream.width,
        stream.height,
        stream.r_frame_rate,
        Number(stream.nb_frames),
        Number(stream.duration),
      ],
      [1080, 1920, "30/1", 450, 15],
    );
    const boundaries = [89, 90, 179, 180, 269, 270, 359, 360];
    const selection = boundaries
      .map((frame) => "eq(n\\," + frame + ")")
      .join("+");
    const rgb = execFileSync(ffmpeg.path, [
      "-loglevel",
      "error",
      "-i",
      join(dir, "reel.mp4"),
      "-vf",
      "select=" + selection + ",scale=1:1",
      "-vsync",
      "0",
      "-pix_fmt",
      "rgb24",
      "-f",
      "rawvideo",
      "pipe:1",
    ]);
    assert.equal(rgb.length, boundaries.length * 3);
    for (const [i, frame] of boundaries.entries()) {
      assert.ok(
        [255, 241, 216].every(
          (value, channel) => Math.abs(rgb[i * 3 + channel] - value) < 12,
        ),
        "Cream fade at frame " + frame,
      );
    }
    const retried = await generateCampaign(job, [], dir, cache);
    assert.deepEqual(retried.fallbackScenes, []);
    assert.equal(boards, 1);
    assert.equal(scenes, 4);
  },
);
