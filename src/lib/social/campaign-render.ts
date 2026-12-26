import { bundle } from "@remotion/bundler";
import {
  openBrowser,
  renderMedia,
  renderStill,
  selectComposition,
} from "@remotion/renderer";
import { resolve, join } from "node:path";
import { copyFile, mkdtemp } from "node:fs/promises";
import { availableParallelism, tmpdir } from "node:os";
import sharp from "sharp";
import { storyboardSchema, type ReelProps } from "./storyboard";

let site: Promise<string> | undefined;
function bundledSite() {
  return (site ??= (async () => {
    const publicDir = await mkdtemp(join(tmpdir(), "social-public-"));
    await copyFile(
      require.resolve(
        "@fontsource/quicksand/files/quicksand-latin-500-normal.woff2",
      ),
      join(publicDir, "quicksand.woff2"),
    );
    const track = process.env.SOCIAL_SOUNDTRACK_MP3;
    if (track) await copyFile(track, join(publicDir, "soundtrack.mp3"));
    return bundle({
      entryPoint: resolve("src/lib/social/reel.tsx"),
      publicDir,
      enableCaching: process.env.SOCIAL_CACHE_BACKEND !== "postgres",
    });
  })().catch((error) => {
    site = undefined;
    throw error;
  }));
}

export async function renderCampaign(inputProps: ReelProps, dir: string) {
  storyboardSchema.parse(inputProps.board);
  const serveUrl = await bundledSite();
  const browserExecutable = process.env.SOCIAL_CHROME_PATH;
  const puppeteerInstance = await openBrowser("chrome", {
    browserExecutable,
    chromeMode: browserExecutable ? "chrome-for-testing" : "headless-shell",
  });
  try {
    const music = !!process.env.SOCIAL_SOUNDTRACK_MP3;
    const options = {
      serveUrl,
      inputProps: { ...inputProps, music },
      puppeteerInstance,
    };
    const still = await selectComposition({ ...options, id: "SocialPromo" });
    const output = join(dir, "promo.png");
    await renderStill({
      ...options,
      composition: still,
      output,
      imageFormat: "png",
      logLevel: "warn",
    });
    await sharp(output).jpeg({ quality: 84 }).toFile(join(dir, "preview.jpg"));
    const composition = await selectComposition({
      ...options,
      id: "SocialReel",
    });
    await renderMedia({
      ...options,
      composition,
      codec: "h264",
      outputLocation: join(dir, "reel.mp4"),
      muted: !music,
      concurrency: Math.min(2, availableParallelism()),
      crf: 19,
      encodingMaxRate: "1500k",
      encodingBufferSize: "2200k",
      logLevel: "warn",
    });
  } finally {
    await puppeteerInstance.close({ silent: true });
  }
}
