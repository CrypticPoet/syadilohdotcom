import { mkdir } from "node:fs/promises";
import sharp from "sharp";
import { catalogue, type Guide } from "./guides";
import { illustration } from "./art";
import type { Draft } from "./brief";
import type { Campaign } from "./storyboard";
import { makeStoryboard, makeImage, GenerationError } from "./generation";
import { renderCampaign } from "./campaign-render";

export async function generateCampaign(
  job: Draft,
  guides: Guide[],
  dir: string,
  cacheDir: string,
): Promise<Campaign> {
  const guide = [...catalogue, ...guides].find(
    (g) => g.id === job.brief.input.guide,
  );
  if (!guide) throw new GenerationError("The selected guide is unavailable.");
  const palette = job.brief.shots[0].palette;
  const { board } = await makeStoryboard(guide, job.brief.input, cacheDir);
  const descriptions = board.highlights.map((h) => h.imagePrompt);
  if (board.heroPrompt === descriptions[0]) board.heroPrompt = "";
  if (board.heroPrompt) descriptions.push(board.heroPrompt);
  const assets = await Promise.allSettled(
    descriptions.map((prompt, i) =>
      makeImage(
        prompt,
        cacheDir,
        undefined,
        job.imageRevisions?.[i + 1],
        palette,
      ),
    ),
  );
  const fallbackScenes: number[] = [];
  let quotaNotice: string | undefined;

  const art = await Promise.all(
    assets.map(async (asset, i) => {
      if (asset.status === "fulfilled") return asset.value;
      if (!process.env.CF_ACCOUNT_ID || !process.env.CF_AI_TOKEN)
        throw asset.reason;
      if (asset.reason instanceof GenerationError && asset.reason.quota)
        quotaNotice = asset.reason.message;
      fallbackScenes.push(i + 1);
      const choices = job.brief.shots;
      const shot = choices[i % choices.length];
      const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 222 540 360" width="1080" height="720">${illustration(shot.scene, palette, 0.4, false, job.brief.seed)}</svg>`;
      return sharp(Buffer.from(svg))
        .resize(768, 768, { fit: "cover" })
        .jpeg({ quality: 88 })
        .toBuffer();
    }),
  );

  await mkdir(dir, { recursive: true });
  await renderCampaign(
    {
      board,
      palette,
      art: art.map(
        (bytes) => "data:image/jpeg;base64," + bytes.toString("base64"),
      ),
      brand: guide.brand,
      website: job.brief.footer,
    },
    dir,
  );
  return { storyboard: board, fallbackScenes, quotaNotice };
}
