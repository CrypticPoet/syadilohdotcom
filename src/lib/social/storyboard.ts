import { z } from "zod";
import type { Palette } from "./art";

const color = z.string().regex(/^#[a-fA-F0-9]{6}$/);
export const storyboardSchema = z.object({
  destination: z.string().min(1).max(46),
  hook: z.string().min(1).max(68),
  deal: z.string().max(32),
  highlights: z
    .array(
      z.object({
        title: z.string().min(1).max(37),
        subtitle: z.string().min(1).max(88),
        imagePrompt: z.string().min(25).max(600),
      }),
    )
    .length(3),
  heroPrompt: z.string().max(600),
  cta: z.string().min(1).max(66),
  palette: z.object({
    background: color,
    surface: color,
    accent: color,
    secondary: color,
    text: color,
  }),
});
export type Storyboard = z.infer<typeof storyboardSchema>;
export type Campaign = {
  storyboard: Storyboard;
  fallbackScenes: number[];
  quotaNotice?: string;
};
export type ReelProps = {
  board: Storyboard;
  art: string[];
  brand: string;
  website: string;
  music?: boolean;
  palette: Palette;
};
