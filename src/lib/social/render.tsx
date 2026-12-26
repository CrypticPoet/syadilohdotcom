import { readFileSync, renameSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import { once } from "node:events";
import { spawn } from "node:child_process";
import { Resvg } from "@resvg/resvg-js";
import satori from "satori";
import sharp from "sharp";
import ffmpeg from "@ffmpeg-installer/ffmpeg";
import { illustration } from "./art";
import type { Brief, Shot } from "./brief";

const fonts = [
  {
    name: "Quicksand",
    weight: 500 as const,
    data: readFileSync(
      require.resolve(
        "@fontsource/quicksand/files/quicksand-latin-500-normal.woff",
      ),
    ),
  },
];
const fps = 30;
const sceneFrames = 4 * fps;
const ink = "#333454";

function lines(title: string) {
  const words = title.split(/ +/);
  if (title.length <= 14 || words.length < 2) return [title];
  const candidates = words
    .slice(1)
    .map((_, i) => [
      words.slice(0, i + 1).join(" "),
      words.slice(i + 1).join(" "),
    ]);
  const score = (pair: string[]) =>
    Math.abs(pair[0].length - pair[1].length) +
    (/ (the|a|in|at|de)$/i.test(pair[0]) ? 7 : 0);
  return candidates.sort((a, b) => score(a) - score(b))[0];
}

async function textPaths(
  text: string,
  y: number,
  size: number,
  width: number,
  spacing = 0,
  color = ink,
  minSize = 24,
) {
  let fontSize = size;
  for (;;) {
    let measured = 0;
    const svg = await satori(
      <div
        style={{
          display: "flex",
          justifyContent: "center",
          width: 540,
          fontFamily: "Quicksand",
          color,
        }}
      >
        <span
          style={{
            fontWeight: 500,
            fontSize,
            letterSpacing: spacing,
            whiteSpace: "nowrap",
            flexShrink: 0,
          }}
        >
          {text}
        </span>
      </div>,
      {
        width: 540,
        height: 110,
        fonts,
        onNodeDetected: (node) => {
          if (node.type === "span") measured = node.width;
        },
      },
    );
    if (measured <= width)
      return `<g transform="translate(0 ${y})">${svg.slice(svg.indexOf(">") + 1, svg.lastIndexOf("</svg>"))}</g>`;
    fontSize = Math.floor((fontSize * width) / measured);
    if (fontSize < minSize)
      throw Error("Headline too wide. Use shorter words.");
  }
}

async function lettering(
  brief: Brief,
  shot: Shot,
  video: boolean,
  last: boolean,
) {
  const title = lines(shot.title);
  const size =
    title.length === 1
      ? 51
      : Math.min(54, Math.floor(850 / Math.max(...title.map((t) => t.length))));
  const top = video ? 137 : 20;
  const brand = await textPaths(brief.brand, top, 21, 300, 1);
  const heading = await Promise.all(
    title.map((s, i) =>
      textPaths(
        s,
        top + (title.length === 1 ? 65 : 39) + i * (size + 1),
        size,
        465,
        -1.45,
      ),
    ),
  );
  const label = await Promise.all(
    shot.label
      .split("\n")
      .map((line, i) =>
        textPaths(
          line,
          top + (video ? (title.length === 1 ? 144 : 171) : 158) + 30 * i,
          video ? 24 : 21,
          video ? 435 : 464,
          0,
          ink,
          17,
        ),
      ),
  );
  const headline = brand + heading.join("") + label.join("");
  if (video && !last) return headline;
  if (!brief.bookingMessage && !video) return headline;
  if (video) {
    const action = await textPaths(
      brief.bookingMessage ? "Plan at " + brief.footer : brief.footer,
      742,
      23,
      350,
      0,
      "#fff4de",
    );
    return (
      headline +
      '<rect x="75" y="728" width="390" height="58" rx="29" fill="#333454"/>' +
      action
    );
  }
  const benefit = await textPaths(
    brief.bookingMessage,
    597,
    20,
    462,
    0,
    ink,
    17,
  );
  const site = await textPaths(brief.footer, 627, 24, 380, 0, ink);
  return (
    headline +
    '<rect x="0" y="582" width="540" height="93" fill="#fff6e8"/>' +
    benefit +
    site
  );
}

function frame(
  shot: Shot,
  overlay: string,
  t: number,
  video: boolean,
  fade = 0,
  seed = 0,
  art?: string,
) {
  const height = video ? 960 : 675;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="${height * 2}" viewBox="0 0 540 ${height}">
    ${art ? `<rect width="540" height="960" fill="#fff6e8"/><image xmlns:xlink="http://www.w3.org/1999/xlink" xlink:href="data:image/jpeg;base64,${art}" x="0" y="${video ? 393 : 222}" width="540" height="360"/>` : illustration(shot.scene, shot.palette, t, video, seed)}
    <g transform="translate(0 ${video ? 10 * (1 - Math.min(t * 6, 1)) ** 2 : 0})">${overlay}</g>
    ${fade > 0 ? `<rect width="540" height="960" fill="#fff1d8" opacity="${fade}"/>` : ""}
    </svg>`;
  return new Resvg(svg, { font: { loadSystemFonts: false } }).render();
}

async function customArtwork(brief: Brief) {
  const account = process.env.CF_ACCOUNT_ID,
    token = process.env.CF_AI_TOKEN;
  if (!account || !token) throw Error("Missing artwork credentials");
  const form = new FormData();
  form.set(
    "prompt",
    `Flat pastel travel illustration of ${brief.title}. ${brief.input.prompt}. Layered vector silhouettes, simple geometry, warm light, scenic architecture and landscapes only. Empty scene, no people, no text, no signs, no typography, no borders.`,
  );
  form.set("width", "1056");
  form.set("height", "704");
  const res = await fetch(
    "https://api.cloudflare.com/client/v4/accounts/" +
      account +
      "/ai/run/@cf/black-forest-labs/flux-2-klein-4b",
    {
      method: "POST",
      headers: { Authorization: "Bearer " + token },
      body: form,
      signal: AbortSignal.timeout(90000),
    },
  );
  const image = res.ok ? (await res.json()).result?.image : undefined;
  if (typeof image !== "string")
    throw Error("Artwork request failed " + res.status);
  return (
    await sharp(Buffer.from(image, "base64"))
      .resize(1080, 720)
      .jpeg()
      .toBuffer()
  ).toString("base64");
}

export async function render(brief: Brief, dir: string) {
  mkdirSync(dir, { recursive: true });
  const video = brief.input.format === "video";
  const first = brief.shots[0];
  const art = brief.input.customArt ? await customArtwork(brief) : undefined;
  const cover = frame(
    first,
    await lettering(brief, first, false, false),
    0.38,
    false,
    0,
    brief.seed,
    art,
  );
  await sharp(cover.pixels, { raw: { width: 1080, height: 1350, channels: 4 } })
    .jpeg({ quality: 95, chromaSubsampling: "4:4:4" })
    .toFile(join(dir, "preview.jpg"));
  if (!video) return;
  const file = join(dir, "working.mp4");
  const encoder = spawn(
    ffmpeg.path,
    [
      "-v",
      "error",
      "-y",
      "-f",
      "rawvideo",
      "-pix_fmt",
      "rgba",
      "-s",
      "1080x1920",
      "-r",
      String(fps),
      "-i",
      "pipe:0",
      "-an",
      "-c:v",
      "libx264",
      "-pix_fmt",
      "yuv420p",
      "-preset",
      "veryfast",
      "-crf",
      "17",
      "-maxrate",
      "1500k",
      "-bufsize",
      "1600k",
      "-g",
      "60",
      "-movflags",
      "+faststart",
      file,
    ],
    { stdio: ["pipe", "ignore", "inherit"] },
  );
  const closed = once(encoder, "close");
  encoder.stdin.on("error", () => encoder.kill());
  try {
    for (const [i, shot] of brief.shots.entries()) {
      const overlay = await lettering(
        brief,
        shot,
        true,
        i === brief.shots.length - 1,
      );
      for (let j = 0; j < sceneFrames; j++) {
        const t = j / (sceneFrames - 1);
        const fade =
          Math.max(
            0,
            i ? 1 - j / 7 : 0,
            i < brief.shots.length - 1 ? 1 - (sceneFrames - 1 - j) / 7 : 0,
          ) * 0.85;
        const pixels = frame(
          shot,
          overlay,
          t,
          true,
          fade,
          brief.seed,
          i === 0 ? art : undefined,
        ).pixels;
        if (!encoder.stdin.write(pixels)) await once(encoder.stdin, "drain");
      }
    }
    encoder.stdin.end();
    if ((await closed)[0] !== 0) throw Error("Video encoding failed");
    renameSync(file, join(dir, "reel.mp4"));
  } finally {
    encoder.kill();
  }
}
