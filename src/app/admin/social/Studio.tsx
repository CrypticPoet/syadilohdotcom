"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type ReactNode } from "react";
import {
  ArrowUpRight,
  Check,
  ChevronRight,
  CircleCheck,
  Download,
  History,
  Image as Picture,
  Inbox,
  LoaderCircle,
  Plane,
  Play,
  Plus,
  Sparkles,
  X,
  RotateCcw,
  CircleDashed,
  Copy,
  BookOpen,
  Clock3,
} from "lucide-react";
import {
  channels,
  type Channel,
  type Draft,
  type RequestSpec,
  type StudioData,
} from "@/lib/social/brief";
import {
  catalogue,
  findGuides,
  guideByUrl,
  guideLink,
  type Guide,
  type Editorial,
} from "@/lib/social/guides";
import styles from "./studio.module.css";

const endpoint = "/api/admin/social";
const statusNames = {
  review: "Needs review",
  queued: "Queued",
  rendering: "Rendering",
  approved: "Approved",
  changes: "Changes requested",
  failed: "Render failed",
};
const names = { instagram: "Instagram", facebook: "Facebook" };
const nav = [
  ["Review queue", Inbox],
  ["Approved", CircleCheck],
  ["Activity", History],
] as const;
const media = (post: Draft, video = false) =>
  endpoint +
  "/" +
  post.id +
  "?v=" +
  post.mediaVersion +
  (video ? "&video" : "");
const pending = (p: Draft) => p.status === "rendering" || p.status === "queued";
const playable = (p: Draft) => !pending(p) && p.status !== "failed";
type Send = (command: object, onGuide?: (g: Guide) => void) => Promise<boolean>;

function Network({ name }: { name: Channel }) {
  return (
    <svg
      aria-hidden="true"
      width="17"
      height="17"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
    >
      {name === "instagram" ? (
        <>
          <rect x="3" y="3" width="18" height="18" rx="5" />
          <circle cx="12" cy="12" r="4" />
          <circle cx="17.5" cy="6.5" r=".5" />
        </>
      ) : (
        <>
          <circle cx="12" cy="12" r="10" />
          <path d="M12 22V9Q12 6 16 7M9 12H16" strokeWidth="2.8" />
        </>
      )}
    </svg>
  );
}

function Dialog({
  close,
  children,
}: {
  close: () => void;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const element = ref.current!;
    element.showModal();
    return () => element.close();
  }, []);
  return (
    <dialog
      ref={ref}
      onCancel={close}
      aria-label="Post studio"
      onClick={(e) => {
        if (e.target === ref.current) close();
      }}
    >
      <div className={styles.dialogInside}>
        <button className={styles.close} aria-label="Close" onClick={close}>
          <X size={20} />
        </button>
        {children}
      </div>
    </dialog>
  );
}

function GuideEditor({
  initial,
  query,
  save,
  cancel,
}: {
  initial?: Guide;
  query: string;
  save: (guide: Editorial) => void;
  cancel: () => void;
}) {
  const [value, set] = useState<Editorial>(
    initial
      ? { ...initial, body: initial.body || "" }
      : {
          brand: "syadiloh",
          subject: query.slice(0, 42),
          title: "",
          summary: "",
          body: "",
        },
  );
  const flight = value.brand === "sthgilf";
  return (
    <form
      className={styles.composer}
      onSubmit={(e) => {
        e.preventDefault();
        save(value);
      }}
    >
      <h2>{initial ? "Edit draft" : "New guide"}</h2>
      <p>
        Write a short editorial guide. The site adds its Smart Mode planner when
        you publish.
      </p>
      <div className={styles.tabs}>
        {(["syadiloh", "sthgilf"] as const).map((brand) => (
          <button
            key={brand}
            type="button"
            aria-pressed={brand === value.brand}
            onClick={() => set({ ...value, brand })}
          >
            {brand}
          </button>
        ))}
      </div>
      <label>
        {flight ? "Route or destination" : "Destination"}
        <input
          required
          minLength={2}
          maxLength={42}
          placeholder={flight ? "Manchester to Lisbon" : "Lisbon"}
          value={value.subject}
          onChange={(e) => set({ ...value, subject: e.target.value })}
        />
      </label>
      <label>
        Guide title
        <input
          required
          minLength={4}
          maxLength={110}
          value={value.title}
          onChange={(e) => set({ ...value, title: e.target.value })}
        />
      </label>
      <label>
        Introduction
        <textarea
          required
          minLength={20}
          maxLength={360}
          placeholder="What makes this trip worth planning?"
          value={value.summary}
          onChange={(e) => set({ ...value, summary: e.target.value })}
        />
      </label>
      <label>
        {flight ? "Route tips" : "Suggested itinerary"}
        <textarea
          required
          rows={6}
          minLength={80}
          maxLength={5000}
          placeholder="Write at least 80 characters. Use blank lines for paragraphs."
          value={value.body}
          onChange={(e) => set({ ...value, body: e.target.value })}
        />
      </label>
      <button className={styles.primary}>Save private guide & select</button>
      <button type="button" onClick={cancel}>
        Cancel
      </button>
    </form>
  );
}

function GuideReview({
  guide: g,
  data,
  send,
  edit,
  back,
}: {
  guide: Guide;
  data: StudioData;
  send: Send;
  edit?: () => void;
  back: () => void;
}) {
  const [confirm, set] = useState(false);
  const live = g.status === "published",
    pending = g.status === "publishing";
  const linked = data.linkedGuideIds.includes(g.id);
  return (
    <div className={styles.composer}>
      <small>
        {g.brand} ·{" "}
        {live
          ? "Published"
          : pending
            ? "Awaiting confirmation"
            : "Private guide"}
      </small>
      <h2>{g.title}</h2>
      <p>{g.summary}</p>
      <div className={styles.prose}>{g.body}</div>
      <small>
        {g.brand}.com{g.path}
      </small>
      {live ? (
        <a target="_blank" rel="noreferrer" href={guideLink(g).split("#")[0]}>
          View published guide <ArrowUpRight />
        </a>
      ) : (
        <>
          {linked && (
            <small>
              This version is locked to a post. Start a new guide for a
              revision.
            </small>
          )}
          {edit && !linked && !pending && (
            <button className={styles.secondary} onClick={edit}>
              Edit draft
            </button>
          )}
          {data.publishers.includes(g.brand) ? (
            <>
              {!pending && (
                <label className={styles.consent}>
                  <input
                    type="checkbox"
                    checked={confirm}
                    onChange={(e) => set(e.target.checked)}
                  />
                  I reviewed this guide and approve making it public on{" "}
                  {g.brand}.com. Published pages are locked.
                </label>
              )}
              <button
                className={styles.primary}
                disabled={!pending && !confirm}
                onClick={() =>
                  send(
                    {
                      action: "publishGuide",
                      id: g.id,
                      hash: g.hash,
                      approve: true,
                    },
                    back,
                  )
                }
              >
                {pending
                  ? "Retry approved publication"
                  : "Approve and publish guide"}
              </button>
            </>
          ) : (
            <small>
              Publishing is disabled for this site. You can still generate and
              review drafts.
            </small>
          )}
        </>
      )}
      <button onClick={back}>Back to post</button>
    </div>
  );
}
function Composer({
  source,
  send,
  data,
  startGuide,
}: {
  source?: Draft;
  send: Send;
  data: StudioData;
  startGuide?: Guide;
}) {
  const [input, set] = useState<RequestSpec>(
    startGuide
      ? { guide: startGuide.id, format: "image", prompt: "", headline: "" }
      : (source?.brief.input ?? {
          guide: "",
          format: "video",
          prompt: "",
          headline: "",
        }),
  );
  const [query, search] = useState("");
  const [mode, show] = useState<"create" | "edit" | "review" | "compose">(
    startGuide ? "review" : "compose",
  );
  const [searching, setSearching] = useState(!source && !startGuide);
  const guide = [...data.guides, ...catalogue].find(
    (g) => g.id === input.guide,
  );
  function choose(g: Guide) {
    set({
      ...input,
      guide: g.id,
      guideUrl: guideByUrl(query, data.guides) ? query.trim() : undefined,
      prompt: g.id === input.guide ? input.prompt : "",
      headline: g.id === input.guide ? input.headline : "",
    });
    search("");
    setSearching(false);
    show("compose");
  }
  if (mode === "create" || mode === "edit")
    return (
      <GuideEditor
        initial={mode === "edit" ? guide : undefined}
        query={query}
        cancel={() => show("compose")}
        save={(value) =>
          send(
            {
              action: "saveGuide",
              guide: value,
              ...(mode === "edit" ? { id: guide?.id, hash: guide?.hash } : {}),
            },
            choose,
          )
        }
      />
    );
  if (guide && mode === "review")
    return (
      <GuideReview
        guide={guide}
        data={data}
        send={send}
        back={() => show("compose")}
        edit={() => show("edit")}
      />
    );
  const urlGuide = guideByUrl(query, data.guides);
  const matches = urlGuide ? [urlGuide] : findGuides(query, data.guides);
  const update = (v: Partial<RequestSpec>) => set({ ...input, ...v });
  const privateGuide = guide?.status && guide.status !== "published";
  return (
    <form
      className={styles.composer}
      onSubmit={(e) => {
        e.preventDefault();
        if (!searching && guide) void send({ action: "create", input });
      }}
    >
      <h2>{source ? "Create a variation" : "Create a post"}</h2>
      {searching || !guide ? (
        <>
          <label>
            Guide URL or search
            <input
              type="search"
              placeholder="Paste a guide link or search by destination"
              autoFocus
              value={query}
              onChange={(e) => search(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  if (matches.length) choose(matches[0]);
                }
              }}
            />
          </label>
          <small>
            {matches.length
              ? matches.length + (matches.length === 1 ? " guide" : " guides")
              : "No matching guides"}{" "}
            · both brands
          </small>
          <div className={styles.results}>
            {matches.map((g) => (
              <button type="button" key={g.id} onClick={() => choose(g)}>
                <span>
                  <small>
                    {g.brand} · {g.status ?? "published"}
                  </small>
                  {g.title}
                </span>
                <ChevronRight />
              </button>
            ))}
          </div>
          <button
            type="button"
            className={styles.secondary}
            onClick={() => show("create")}
          >
            <Plus />
            Create a guide
          </button>
          {guide && source && (
            <button type="button" onClick={() => setSearching(false)}>
              Cancel search
            </button>
          )}
        </>
      ) : (
        <>
          <div className={styles.selected}>
            <small>
              {guide.brand} · {guide.status ?? "published"}
            </small>
            <strong>{guide.title}</strong>
            <div>
              <button type="button" onClick={() => setSearching(true)}>
                Change guide
              </button>
              {guide.status ? (
                <button type="button" onClick={() => show("review")}>
                  {privateGuide ? "Review guide" : "Guide details"}
                </button>
              ) : (
                <a
                  href={guideLink(guide).split("#")[0]}
                  target="_blank"
                  rel="noreferrer"
                >
                  View guide <ArrowUpRight size={14} />
                </a>
              )}
            </div>
          </div>
          <label>
            Creative prompt (optional)
            <textarea
              rows={4}
              maxLength={1200}
              value={input.prompt}
              placeholder="Start on lilac streets at dusk. End with lanterns reflected in the Tiber beneath Castel Sant’Angelo."
              onChange={(e) => update({ prompt: e.target.value })}
            />
          </label>
          <label>
            Headline (optional)
            <input
              placeholder="Use the storyboard’s hook"
              maxLength={46}
              value={input.headline}
              onChange={(e) => update({ headline: e.target.value })}
            />
          </label>
          {data.generationNotice && (
            <p role="status">{data.generationNotice}</p>
          )}
          {privateGuide && (
            <small>
              Generating locks this guide version. Publish it separately before
              approving the post.
            </small>
          )}
          <button className={styles.primary}>
            <Sparkles />
            Generate Reel and promo image
          </button>
          <small>15-second Reel · 4:5 promo image</small>
        </>
      )}
    </form>
  );
}
function Review({
  data,
  openGuide,
  post,
  send,
  variation,
}: {
  data: StudioData;
  openGuide: (g: Guide) => void;
  post: Draft;
  send: Send;
  variation: () => void;
}) {
  const [showPromo, setShowPromo] = useState(false);
  const [channel, select] = useState<Channel>("instagram");
  const [captions, setCaptions] = useState(post.brief.captions);
  const [targets, setTargets] = useState<Channel[]>(channels);
  const [request, setRequest] = useState(false);
  const [note, setNote] = useState("");
  const { input, title, brand, link, shots, facts } = post.brief;
  const guide = [...data.guides, ...catalogue].find(
    (g) => g.id === input.guide,
  );
  const privateGuide = guide?.status && guide.status !== "published";
  const video = input.format === "video",
    editable = post.status === "review";
  const dirty = channels.some((c) => post.brief.captions[c] !== captions[c]);
  const act = (action: string, extra = {}) =>
    send({ id: post.id, version: post.version, action, ...extra });
  return (
    <div className={styles.inspect}>
      <div className={styles.viewer}>
        {playable(post) ? (
          video && !showPromo ? (
            <video
              controls
              playsInline
              preload="auto"
              aria-label={title}
              src={media(post, true)}
            />
          ) : (
            <Image
              unoptimized
              width={1080}
              height={1350}
              alt={title}
              src={media(post) + (showPromo ? "&promo" : "")}
            />
          )
        ) : (
          <p>{statusNames[post.status]}</p>
        )}
        {playable(post) && post.pipeline && (
          <div className={styles.tabs}>
            <button
              aria-pressed={!showPromo}
              onClick={() => setShowPromo(false)}
            >
              Reel
            </button>
            <button aria-pressed={showPromo} onClick={() => setShowPromo(true)}>
              Promo image
            </button>
          </div>
        )}
        {playable(post) && (
          <a
            href={
              media(post, video && !showPromo) +
              (showPromo ? "&promo" : "") +
              "&download"
            }
            download
          >
            <Download size={16} />
            {showPromo
              ? "PNG · 1080 × 1350"
              : video
                ? "MP4 · 1080 × 1920"
                : "JPEG · 1080 × 1350"}
          </a>
        )}
      </div>
      <div className={styles.inspector}>
        <small>
          {brand} &nbsp; / &nbsp; {statusNames[post.status]} ·{" "}
          {post.pipeline ? "Remotion campaign" : "Preset pilot"}
        </small>
        <h2>{title}</h2>
        {post.note && <p className={styles.summary}>{post.note}</p>}
        <div className={styles.tabs}>
          {channels.map((c) => (
            <button
              key={c}
              onClick={() => select(c)}
              aria-pressed={channel === c}
            >
              <Network name={c} />
              {names[c]}
            </button>
          ))}
        </div>
        <label>
          {names[channel]} caption
          <textarea
            rows={5}
            maxLength={2200}
            readOnly={!editable}
            value={captions[channel]}
            onChange={(e) =>
              setCaptions({ ...captions, [channel]: e.target.value })
            }
          />
        </label>
        {privateGuide && (
          <button className={styles.secondary} onClick={() => openGuide(guide)}>
            Review linked guide before post approval
          </button>
        )}
        <details>
          <summary>
            <BookOpen size={16} /> Guide & creative brief
          </summary>
          {privateGuide ? (
            <p>Private · {guide.title}</p>
          ) : (
            <a target="_blank" rel="noreferrer" href={link}>
              {guide?.title || "Open guide"} <ArrowUpRight size={14} />
            </a>
          )}
          {input.prompt && <p>{input.prompt}</p>}
          {post.campaign ? (
            <>
              <p>
                <strong>Hook</strong> · {post.campaign.storyboard.hook}
              </p>
              <ol>
                {post.campaign.storyboard.highlights.map((h, i) => (
                  <li key={i}>
                    {(i + 1) * 3}s · {h.title} · {h.subtitle}
                    <p>{h.imagePrompt}</p>
                    {editable && !dirty && (
                      <button
                        type="button"
                        onClick={() => act("regenerateScene", { scene: i + 1 })}
                      >
                        Regenerate scene {i + 1} art
                      </button>
                    )}
                  </li>
                ))}
              </ol>
              <p>
                <strong>CTA</strong> · {post.campaign.storyboard.cta}
              </p>
              {editable && !dirty && post.campaign.storyboard.heroPrompt && (
                <button
                  type="button"
                  onClick={() => act("regenerateScene", { scene: 4 })}
                >
                  Regenerate promo artwork
                </button>
              )}
            </>
          ) : post.pipeline ? (
            <p>The storyboard will appear once the worker finishes.</p>
          ) : video ? (
            <ol>
              {shots.map((shot, i) => (
                <li key={i}>
                  {4 * i}s · {shot.title} — {shot.label}
                </li>
              ))}
            </ol>
          ) : (
            <p>{shots[0].label}</p>
          )}
          {post.brief.bookingMessage && (
            <p>
              {video ? "Plan at " : post.brief.bookingMessage + " · "}
              {post.brief.footer}
            </p>
          )}
          {facts.map((f) => (
            <p key={f}>{f}</p>
          ))}
        </details>
        {editable && !dirty && !request && (
          <>
            <div className={styles.checks}>
              {channels.map((c) => (
                <label key={c}>
                  <input
                    type="checkbox"
                    checked={targets.includes(c)}
                    onChange={(e) =>
                      setTargets(
                        e.target.checked
                          ? [...targets, c]
                          : targets.filter((x) => x !== c),
                      )
                    }
                  />
                  {names[c]}
                </label>
              ))}
            </div>
            <button
              className={styles.primary}
              disabled={!targets.length || !!privateGuide}
              onClick={() => act("approve", { targets })}
            >
              <Check />
              Approve{" "}
              {targets.length === 2
                ? "both"
                : targets.length === 1
                  ? names[targets[0]]
                  : ""}
            </button>
            <button
              className={styles.secondary}
              onClick={() => setRequest(true)}
            >
              Request changes
            </button>
          </>
        )}
        {editable && dirty && (
          <button
            className={styles.primary}
            disabled={channels.some((c) => !captions[c].trim())}
            onClick={() => act("edit", { captions })}
          >
            Save captions
          </button>
        )}
        {editable && request && !dirty && (
          <>
            <label>
              Review note
              <textarea
                value={note}
                rows={2}
                maxLength={500}
                onChange={(e) => setNote(e.target.value)}
              />
            </label>
            <button
              className={styles.primary}
              disabled={!note.trim()}
              onClick={() => act("changes", { note })}
            >
              Save request
            </button>
            <button onClick={() => setRequest(false)}>Cancel</button>
          </>
        )}
        {post.status === "approved" && (
          <p>Approved for {post.targets.map((c) => names[c]).join(" and ")}.</p>
        )}
        {["changes", "approved"].includes(post.status) && (
          <button className={styles.primary} onClick={() => act("reopen")}>
            <RotateCcw />
            Return to review
          </button>
        )}
        {(post.status === "failed" ||
          (editable && !!post.campaign?.fallbackScenes.length)) && (
          <button className={styles.primary} onClick={() => act("retry")}>
            Retry generation
          </button>
        )}
        {!dirty && !request && !pending(post) && (
          <button onClick={variation}>
            <Copy />
            Create a variation
          </button>
        )}
        <small>
          Meta disconnected · Post approval saves your decision only.
        </small>
      </div>
    </div>
  );
}

export default function Studio({ initial }: { initial: StudioData }) {
  const [data, setData] = useState(initial);
  const [tab, setTab] = useState(0);
  const [selected, setSelected] = useState("");
  const [inspected, setInspected] = useState<Draft>();
  const [page, setPage] = useState(0);
  const [creating, create] = useState(false);
  const [guideId, setGuideId] = useState("");
  const reviewing = data.guides.find((g) => g.id === guideId);
  const [brand, filter] = useState("all");
  const [kind, format] = useState("all");
  const [error, fail] = useState("");
  const [notice, notify] = useState("");
  const [busy, setBusy] = useState(false);
  const active =
    data.posts.find((p) => p.id === selected) ??
    (inspected?.id === selected ? inspected : undefined);
  const working = data.pending;
  const resource =
    endpoint +
    "?" +
    new URLSearchParams({
      status: tab === 1 ? "approved" : "review",
      brand,
      format: kind,
      page: String(page),
    });
  useEffect(() => {
    if (busy) return;
    const controller = new AbortController();
    async function refresh() {
      try {
        const response = await fetch(resource, { signal: controller.signal });
        if (response.ok) {
          const next = await response.json();
          if (!controller.signal.aborted) setData(next);
        } else if (response.status === 404) {
          window.location.reload();
        }
      } catch {
        if (!controller.signal.aborted) fail("Could not refresh the queue.");
      }
    }
    void refresh();
    const timer = setInterval(
      refresh,
      working ? (data.admin === "local" ? 1600 : 5000) : 30000,
    );
    return () => {
      clearInterval(timer);
      controller.abort();
    };
  }, [resource, working, busy, data.admin]);
  useEffect(() => {
    if (!notice) return;
    const id = setTimeout(() => notify(""), 4000);
    return () => clearTimeout(id);
  }, [notice]);
  function close() {
    setSelected("");
    setInspected(undefined);
    setGuideId("");
    create(false);
    fail("");
  }
  async function inspect(id: string) {
    const local = data.posts.find((p) => p.id === id);
    if (local) {
      setSelected(id);
      return;
    }
    fail("");
    const response = await fetch(
      endpoint + "?id=" + encodeURIComponent(id),
    ).catch(() => null);
    if (!response?.ok) {
      fail("Could not open this draft.");
      return;
    }
    setInspected(await response.json());
    setSelected(id);
  }
  const send: Send = async (payload, onGuide) => {
    if (busy) return false;
    setBusy(true);
    fail("");
    try {
      const res = await fetch(resource, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (res.status === 403) {
        fail("Session expired. Reload and sign in to continue.");
        return false;
      }
      const body = await res.json();
      if (!res.ok) {
        if (res.status === 409) {
          setData(await (await fetch(resource)).json());
        }
        fail(body.error);
        return false;
      }
      setData(body);
      if (body.post?.id === selected) setInspected(body.post);
      if (body.guide) {
        onGuide?.(body.guide);
        return true;
      }
      if ("action" in payload && payload.action === "edit") {
        notify("Captions saved");
        return true;
      }
      if (creating) {
        setTab(0);
        setPage(0);
        filter("all");
        format("all");
      }
      notify(
        body.post.status === "approved"
          ? "Approved. No social posts were sent."
          : body.post.status === "queued"
            ? "Draft added to the render queue."
            : "Review queue updated.",
      );
      close();
      return true;
    } catch {
      fail("Could not save. Check your session and try again.");
      return false;
    } finally {
      setBusy(false);
    }
  };
  const visible = data.posts.filter(
    (p) =>
      (tab === 1) === (p.status === "approved") &&
      (brand === "all" || p.brief.brand === brand) &&
      (kind === "all" ||
        p.brief.input.format === kind ||
        (kind === "image" && !!p.pipeline)),
  );
  const message = error && (
    <p role="alert" className={styles.error}>
      {error}
    </p>
  );
  return (
    <div className={styles.studio}>
      <header className={styles.header}>
        <div>
          <div className={styles.wordmark}>
            <Plane size={24} fill="currentColor" />
            syadiloh<span>Social studio</span>
          </div>
          <nav>
            {nav.map(([name, Icon], i) => (
              <button
                key={name}
                aria-pressed={tab === i}
                onClick={() => {
                  setTab(i);
                  setPage(0);
                  filter("all");
                  format("all");
                }}
              >
                <Icon />
                {name}
                {!i && <b>{data.reviewCount}</b>}
              </button>
            ))}
          </nav>
          <div className={styles.pilot}>
            <i />
            {data.admin}
          </div>
        </div>
      </header>
      <main>
        <div className={styles.top}>
          <div>
            <h1>{nav[tab][0]}</h1>
            <p>
              {
                [
                  "Review your images and Reels before approval.",
                  "Approved drafts stay here until you reopen them.",
                  "Rendering and review history for both brands.",
                ][tab]
              }
            </p>
          </div>
          <button className={styles.primary} onClick={() => create(true)}>
            <Plus />
            Create post
          </button>
        </div>
        {data.generationNotice && (
          <p role="status" className={styles.summary}>
            {data.generationNotice}
          </p>
        )}
        {tab !== 2 ? (
          <>
            <div className={styles.filters}>
              <div className={styles.tabs}>
                {["all", "syadiloh", "sthgilf"].map((b) => (
                  <button
                    key={b}
                    onClick={() => {
                      filter(b);
                      setPage(0);
                    }}
                    aria-pressed={brand === b}
                  >
                    {b === "all" ? "All brands" : b}
                  </button>
                ))}
              </div>
              <select
                aria-label="Media format"
                value={kind}
                onChange={(e) => {
                  format(e.target.value);
                  setPage(0);
                }}
              >
                <option value="all">All formats</option>
                <option value="image">Images</option>
                <option value="video">Reels</option>
              </select>
            </div>
            <div className={styles.grid}>
              {visible.map((p, index) => {
                const { title, brand, input } = p.brief;
                const reel = input.format === "video";
                return (
                  <button
                    className={styles.card}
                    key={p.id}
                    onClick={() => setSelected(p.id)}
                  >
                    <span className={styles.thumbnail}>
                      {playable(p) ? (
                        <Image
                          unoptimized
                          loading={index < 3 ? "eager" : "lazy"}
                          src={media(p)}
                          width={1080}
                          height={1350}
                          alt=""
                        />
                      ) : (
                        <span>
                          {pending(p) ? (
                            <LoaderCircle className={styles.spin} />
                          ) : (
                            <CircleDashed />
                          )}
                          {statusNames[p.status]}
                        </span>
                      )}
                      <span className={styles.badge}>
                        {reel ? (
                          <>
                            <Play fill="currentColor" />
                            {p.pipeline ? "0:15" : "0:16"}
                          </>
                        ) : (
                          <Picture />
                        )}
                      </span>
                    </span>
                    <span className={styles.info}>
                      <span className={styles.brand}>
                        {brand}
                        {p.scheduledDay ? " · Daily draft" : ""}
                        <span>
                          {(p.targets.length ? p.targets : channels).map(
                            (c) => (
                              <Network key={c} name={c} />
                            ),
                          )}
                        </span>
                      </span>
                      <strong>{title}</strong>
                      <span className={styles.state}>
                        <span>
                          {p.status === "approved" ? (
                            <CircleCheck />
                          ) : (
                            <Clock3 />
                          )}
                          {statusNames[p.status]}
                        </span>
                        <ChevronRight />
                      </span>
                    </span>
                  </button>
                );
              })}
            </div>
            {data.pageCount > 1 && (
              <div className={styles.pagination}>
                <button
                  className={styles.secondary}
                  disabled={data.page === 0}
                  onClick={() => setPage(data.page - 1)}
                >
                  Previous
                </button>
                <span>
                  Page {data.page + 1} of {data.pageCount}
                </span>
                <button
                  className={styles.secondary}
                  disabled={data.page + 1 >= data.pageCount}
                  onClick={() => setPage(data.page + 1)}
                >
                  Next
                </button>
              </div>
            )}
            {!visible.length && (
              <p className={styles.empty}>No posts in this view.</p>
            )}
          </>
        ) : (
          <div className={styles.events}>
            {data.events.map((e, i) => (
              <button
                key={i}
                onClick={() => {
                  if (data.guides.some((g) => g.id === e.id)) {
                    setGuideId(e.id);
                    create(true);
                  } else void inspect(e.id);
                }}
              >
                <strong>{e.title}</strong>
                <span>{e.action}</span>
                <time>
                  {new Date(e.time)
                    .toISOString()
                    .slice(0, 16)
                    .replace("T", " ")}{" "}
                  UTC
                </time>
                <ChevronRight />
              </button>
            ))}
          </div>
        )}
        <footer>
          Meta disconnected
          {data.admin !== "local" && (
            <form method="post" action="/api/admin/social/session">
              <button>Sign out</button>
            </form>
          )}
        </footer>
        {!active && !creating && message}
        {notice && (
          <div className={styles.toast} role="status">
            {notice}
          </div>
        )}
        {(active || creating) && (
          <Dialog close={close}>
            <fieldset disabled={busy}>
              {creating ? (
                <Composer
                  source={active}
                  send={send}
                  data={data}
                  startGuide={reviewing}
                />
              ) : reviewing ? (
                <GuideReview
                  guide={reviewing}
                  data={data}
                  send={send}
                  back={() => setGuideId("")}
                />
              ) : (
                active && (
                  <Review
                    data={data}
                    openGuide={(g) => setGuideId(g.id)}
                    key={active.id + active.version}
                    post={active}
                    send={send}
                    variation={() => create(true)}
                  />
                )
              )}
              {message}
            </fieldset>
          </Dialog>
        )}
      </main>
    </div>
  );
}
