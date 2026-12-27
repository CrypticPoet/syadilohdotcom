import { z } from "zod";
import type { Draft } from "./brief";

export const queueView = z.object({
  status: z.enum(["any", "review", "approved"]).catch("any").default("any"),
  brand: z.enum(["all", "syadiloh", "sthgilf"]).catch("all").default("all"),
  format: z.enum(["all", "image", "video"]).catch("all").default("all"),
  page: z.coerce.number().int().min(0).max(100_000).catch(0).default(0),
});
export type QueueView = z.infer<typeof queueView>;
export const queuePageSize = 36;

export function queuePage(posts: Draft[], view: QueueView) {
  const matches = posts.filter(
    (p) =>
      (view.status === "any" ||
        (p.status === "approved") === (view.status === "approved")) &&
      (view.brand === "all" || view.brand === p.brief.brand) &&
      (view.format === "all" ||
        view.format === p.brief.input.format ||
        (view.format === "image" && p.pipeline === "remotion")),
  );
  const lastPage = Math.max(0, Math.ceil(matches.length / queuePageSize) - 1);
  const page = Math.min(view.page, lastPage);
  const start = page * queuePageSize;
  return {
    posts: matches.slice(start, start + queuePageSize),
    page,
    pageCount: lastPage + 1,
  };
}
