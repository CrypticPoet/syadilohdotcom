# Social publishing engineering handoff

Read the [product plan](README.md) first. This document describes the production target. See [the pilot guide](pilot.md) for the local and hosted implementations. Syadiloh hosts the shared queue and Sthgilf accepts approved editorial guides through its own API. Meta integration remains a separate project. Keep live accounts and metered credentials out of simulation.

## Architecture

Keep control in the Syadiloh Next.js app. Use an isolated Postgres `social` schema, a TypeScript worker on the existing server, private object storage and two independent Meta adapters. The sibling site serves its own route data and landing experience. No Redis or separate admin deployment is needed at this volume.

~~~mermaid
flowchart LR
  H[Published holiday guides] --> S[Validated sources]
  F[Published Sthgilf routes] --> S
  S --> P[Daily planner]
  U[Admin prompt] --> P
  P --> J[(Postgres jobs)]
  J --> R[Render worker]
  R --> A[Private media]
  R --> Q[Review queue]
  A --> Q
  Q -->|Admin approves version and targets| D[(Scheduled deliveries)]
  D --> I[Instagram]
  D --> B[Facebook Page]
  D --> M[Manual sticker task]
  I --> L[Publication history]
  B --> L
  M --> L
  L --> T[Guide traffic and outcomes]
  T -->|Aggregate only| P
~~~

### Repository map

- Follow both repositories' `AGENTS.md` and read their local Next guides before implementation. Syadiloh uses Next 16.3.4, React 19 and Cache Components. Read `node_modules/next/dist/docs/01-app/02-guides/{authentication,authentication-with-cache-components,data-security}.md` and `01-app/01-getting-started/15-route-handlers.md`. Keep session reads at request time behind Suspense. Use a server-only authorisation layer at each read, action and Route Handler. Never put private queue data or media URLs in a shared cache.
- Existing patterns — [travel repository](../../src/lib/travel/repository.ts), [validation](../../src/lib/travel/types.ts), [leased jobs](../../src/lib/travel/pipeline.ts), [cron authentication](../../src/app/api/travel/cron/route.ts), [integration fixtures](../../tests/travel.integration.test.ts). Reuse patterns, keep publication queues and credentials separate. The travel refresh cron is unrelated.
- Proposed Syadiloh paths — `src/app/admin/social/`, `src/components/social/`, `src/app/api/admin/social/`, `src/app/api/social/` for narrowly scoped public or machine endpoints, `src/lib/social/{auth,sources,planner,briefs,render,assets,review,delivery,meta,metrics,budget}`, `migrations/social/`, `scripts/social.ts`, `tests/social*.test.ts`.
- Existing Sthgilf anchors — `../sthgilf.com/src/lib/flight-content/{types,repository}.ts`, `content/flights/published.json`, `src/app/api/{chat,flight-enquiries}/route.ts`. Make changes only in the specified sibling. Each site gets its own `src/app/social/page.tsx`, public tile reader and first-party event capture. Keep imports and releases independent.

### Source exchange

**Dry-run.** Import explicit copies of the two schemaVersion 1 published manifests via CLI. Parse each in its owning repository or against a versioned narrow Zod contract. Store small, rights-safe fixtures for CI. A local sibling path is never a production dependency.

**Live.** Read Syadiloh's current published projection from `travel.pages` or the explicitly deployed snapshot. In Sthgilf add a server-authenticated, read-only `GET /api/internal/social/routes` backed by its configured publication mode, filtering `flight_content.pages` to published routes. Support cursor pagination and a single-path lookup. Use scoped bearer credentials over HTTPS and an allowlisted host. Return only versioned public facts. Do not share DB credentials. Add a separate aggregate route-count feed for ranking. Prohibit silent fallback between live and snapshot.

**Contract.** Source = schema version, brand, canonical path, page hash, published timestamp, type, stable subject IDs, heading, fact list with field pointers and source dates, available rights records and source URL. Reject mixed brands, paths outside the expected directory, unresolved IDs, unexpected redirects or duplicate paths. Never scrape HTML for material already available as structured data. Exclude chat content, enquiries and any raw traffic records.

Sync daily before planning. Mark missing paths inactive only after a successful complete scan. Record the exact source revision referenced by a draft. Re-read it without stale cache at approval and just before dispatch. A withdrawn, changed or unreachable source blocks that delivery. Revalidate and approve changed facts again. Preserve the original evidence for history. Check the deployed canonical page returns a real guide on the expected host before scheduling a live test.

## Running without a new hosting bill

1. **Preferred** — use the existing always-on host. Run a locked Node environment with the project's compatible Node version, FFmpeg, ffprobe, Sharp, Satori, `@resvg/resvg-js` and licensed static fonts. Pin versions in a container or lockfile. Start with one video job, two image jobs and a separate dispatch process. Benchmark a full day and inspect CPU, peak memory, temporary disk and latency. The web process only enqueues work.
2. **CI alternative** — a protected scheduled workflow with read-only checkout, encrypted environment secrets, concurrency limits, a bounded drain command and manual reruns. Prefer an existing self-hosted runner. Use a trusted branch and no secrets on untrusted PRs. Keep persistent state in Postgres and object storage. Check remaining runner minutes and artifact limits first. Do not run a hosted CI job every minute. Batch generation once daily, trigger dispatch around approved windows and reconcile in subsequent runs. [Scheduled CI may be delayed](https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows). Use the always-on worker for tight deadlines.
3. **Storage** — reuse existing private storage first. An alternative is [R2 Standard](https://developers.cloudflare.com/r2/pricing/) within its account-wide free allowance, with [short-lived signed GETs](https://developers.cloudflare.com/r2/api/s3/presigned-urls/) for Meta. Confirm billing eligibility and free headroom before activation. Keep reviewed masters immutable. At 6 Mbps, a 16-second Reel is about 12 MB. Sixty Reels plus 120 images at 1 MB each are about 840 MB/month before variants, intermediate files and backups. Delete rejected working files after seven days and unused intermediates after 48 hours. Preserve approved exports, checksums, audit evidence and small previews under a documented retention policy. Warn at 70%, stop new renders before a paid threshold. Never purge an asset in flight.
4. **Clock** — daily planner at 05:20 Europe/London fills days D+1 to D+3. Dispatch every minute on the server. Store UTC instants plus local date, slot and IANA zone. Use a fixed local slot key across DST. Warn an hour before missing approval. Stop unapproved slots at due time. Allow an already approved job 15 minutes to begin. Missed slots go back for explicit rescheduling. Never burst-publish a backlog.

Separate runtime configuration by purpose. Suggested keys include `SOCIAL_MODE=simulate|live`, `SOCIAL_PUBLISH_ENABLED=false`, `SOCIAL_PAID_ENABLED=false`, `SOCIAL_DATABASE_URL`, `STHGILF_SOCIAL_FEED_URL`, `SOCIAL_FEED_TOKEN`, storage endpoint/bucket and scoped credentials, `CF_ACCOUNT_ID`, `CF_WORKERS_AI_TOKEN`, `META_APP_ID`, `META_APP_SECRET`, `META_GRAPH_VERSION`, token encryption key reference, canonical origins and admin identity-provider settings. Use workload identity for optional Google access. Keep secrets in the host secret manager. Never expose provider credentials to the client, model or logs. Use distinct keys and accounts for tests. No production secrets required for fixture tests.

## Data model and invariants

Use additive SQL, UUIDs and UTC timestamps. Enforce brand ownership with composite foreign keys, transactions and server-side authorisation. Money uses integer micro-USD. Non-secret provider metadata can be JSONB. Keep searchable status, IDs, schedule and counts typed.

| Tables under `social` | Required facts and uniqueness |
|---|---|
| `brands`, `memberships`, `accounts` | Brand, allowlisted origin, timezone, role, provider, external account ID, linked Page, display name, scopes, sealed token reference, expiry, health, last check and pause. Disallow binding the same external target to another brand. |
| `sources`, `source_versions`, `route_priorities` | Unique brand + path and source + hash. Immutable fact projection, active flag, ranking input, evidence timestamps, pin and suppression dates. |
| `slots`, `posts`, `revisions` | Unique brand + local date + slot key. Store prompt/manual origin, active revision, brief, model and template versions, source hash, shot list and reason selected. Immutable revision number per post. A new candidate cannot silently replace an approved slot. |
| `assets`, `renditions` | Immutable object key, checksum, dimensions, duration, licence and AI provenance. Rendition binds revision, placement, final file and cover, caption, alt text, disclosure, credits and CTA. |
| `approvals`, `deliveries`, `attempts` | Approval binds approving identity, exact target payload digest, scheduled time and revocation. One delivery per approved target, append-only attempts. Unique live reservation for logical post + account + placement across revisions. Unique provider + account + remote ID when present. |
| `jobs`, `audit_events` | Unique job purpose + idempotency key, due time, state, lease token, expiry, attempts and sanitised errors. Record actor, action, correlation ID and timestamp for each change. |
| `budget_windows`, `usage` | Shared start/end, paid cap, free quota day, provider request key, reserved amount, measured usage and settlement. One reservation per logical provider request. |
| `links`, `metric_samples`, `route_daily` | Opaque key bound to an approved guide and placement, publication status, metric source, window and capture time. Unique metric and observation window. Keep only aggregate traffic. |

**Review lifecycle.** Planned → generating → needs review → approved. Rejected and changes requested preserve the reason. A regenerate creates a new immutable revision. An admin may approve a subset of named renditions. Derive the post badge from its individual deliveries. Never store “posted” as a global boolean.

**Delivery lifecycle.** Scheduled → preparing → submitted → verifying → published. Side states include awaiting manual action, retry due, blocked, unknown outcome, missed, cancelled and failed. Store a separate remote visibility flag for subsequent removal, expiry or an external edit. A Story that expired was still published. A draft simulation is never a live publication.

**Approval transaction.** Lock the slot and current revision. Verify role, expected version, preview digest, source, media, rights, budget status, URL, destination accounts and time. Compute a digest over canonical source hash, exact media checksums including cover, text, alt, credits, CTA, disclosure, placement, remote account and schedule. Insert approvals, delivery rows, jobs and audit events atomically. The API accepts an idempotency key. Return conflict if another editor changed the revision. Approving a plan or a prompt alone cannot authorise a post.

**Dispatch transaction.** Claim with `FOR UPDATE SKIP LOCKED`, a renewable lease and ownership token. Recheck the matching unrevoked approval, digest, current account binding, pauses and live flag at claim and at the last irreversible request. Fence stale workers when saving state. Never hold a transaction during a network request. Record send intent and upload IDs before each irreversible step. Once sent, revocation cannot guarantee recall. Show “in flight” and reconcile. Never reset an uncertain send to a fresh job after a lease expires.

**Edits and recovery.** Changes to a shared file invalidate all affected unpublished approvals. A caption change invalidates only its target when the others' approved bytes and payload remain identical. Cancel pending jobs for superseded targets. Preserve successes and prevent another revision duplicating a successful delivery. A deliberate repost requires a new logical post and an explicit warning. Manual tasks require reviewer, evidence, actual time and any available URL or ID. Keep manual and API delivery mutually exclusive for the same placement.

## Generation worker

1. Select and reserve an eligible source per slot in a transaction. Check active, reserved and recently published items. Record the selection reason. Block identical scripts and duplicate file hashes. Flag close copy and visually similar crops for review.
2. Accept prompts as untrusted text, never HTML, shell fragments, model tools or URL authority. Extract a typed brief. Only the server can select an account or spend money. Cap input size and output tokens. Treat guide text strictly as data.
3. Generate against an allowlisted set of facts. Require a Zod-validated result like the abbreviated example below. Each factual statement or scene references a supplied fact. Compare numbers, locations, airport codes, trip length and prohibited commercial claims deterministically. Reject unsupported claims even if they have a valid fact ID. Keep the source panel beside the draft for semantic review.
4. Reserve projected usage before external calls. Lock the budget row, subtract spent and pending, reject over-limit or unknown pricing, honour the UTC quota and prevent concurrent double spends. Settle measured costs and release unused reservations. Count retries, tests and on-demand posts. If a provider times out after accepting a billable request, retain the reservation until reconciled. Disable automatic paid fallback.
5. Retrieve a cleared asset or request a text-free background. For Workers AI use the documented [Klein multipart contract](https://developers.cloudflare.com/workers-ai/models/flux-2-klein-4b/). Decode and inspect the returned bytes, then crop with a stored focal point. Run generation only on the server. Persist asynchronous Veo operation IDs and poll with backoff. Use one output, no generated audio and the provider's [people suppression option](https://docs.cloud.google.com/gemini-enterprise-agent-platform/reference/rest/Shared.Types/VideoGenerationModelParams) where supported. Hold uncertain content. Retain the originals and disclosure metadata.
6. Render and validate final assets. Reject wrong file signatures, excess size, overflow, clipped marks, illegible contrast, malformed video, black frames, unsupported typography or broken links. Screen backgrounds and sampled frames for stray lettering and people. Require full video playback review for geography, architecture, motion, faces and claims. Do not let a failed check default to approved.
7. Save to immutable object keys, then atomically move to review. Caption-only changes reuse the media. A scene retry reuses the other approved inputs, produces a new export and returns to review. Limit automatic validation repairs to one within quota, then route to a human.

~~~json
{
  "brand": "sthgilf",
  "path": "/flights/from/london/to/paris",
  "format": "image",
  "template": "route-card-v1",
  "hook": "London to Paris",
  "subhead": "Which airport works for your hotel?",
  "facts": ["routes[london-to-paris].advice[2]"],
  "background": "Empty train carriage, window light, no lettering or people",
  "cta": "open_route",
  "instagram": "Compare the transfer before you pick a flight. Find London to Paris in our bio.",
  "facebook": "Compare Paris airport transfers before you pick a flight.",
  "alt": "London to Paris airport comparison with an empty train carriage."
}
~~~

For video, require an ordered list of shots with start, duration, fact IDs, selected asset or visual prompt, motion and overlay. Durations must sum to the requested length. Generate per-placement links after validation. Never let the model construct a destination.

## Meta setup from scratch

1. **Brand assets.** The owner creates or claims the business portfolio in [Meta Business Suite](https://business-auth.facebook.com/business/learn/lessons/introduction-meta-business-suite), enables two-factor authentication, assigns a backup owner, creates one Facebook Page for each brand and creates or converts the matching Instagram account to Business. Connect each pair. Confirm the names, handles, Page permissions, website, contact information and profile link. Disable duplicate native automatic cross-sharing for these tests.
2. **Developer app.** Register a Meta developer app for the business. Use Facebook Login for Business with the [Instagram API with Facebook Login](https://www.postman.com/meta/instagram/documentation/6yqw8pt/instagram-api) and Pages API. Configure allowed HTTPS origins and exact OAuth callbacks for each environment, privacy policy, data deletion instructions or callback and deauthorisation handling. Pin a supported Graph version after smoke testing. The reviewed references show v27.0. Do not depend on unversioned URLs.
3. **Access.** Start with app-role testers who control designated test assets. Verify the Page task `CREATE_CONTENT`, required Page Publishing Authorization and 2FA. Request the minimum set for the selected surfaces. Baseline candidates are `pages_show_list`, `pages_read_engagement`, `pages_manage_posts`, `instagram_basic` and `instagram_content_publish`. Compare the endpoint-specific requirements against actual role assignment in the app dashboard. Business Manager grants can have additional dependencies. Check Insights permissions separately, including `instagram_manage_insights` and `read_insights` where applicable. Leave advertising features disabled. Complete any required [Advanced Access, App Review and business verification](https://developers.facebook.com/docs/resp-plat-initiatives/individual-processes/data-handling-questions/faqs) before expanding beyond permitted roles. Keep test recordings and exact repro steps for each permission.
4. **Connect in admin.** An owner selects one brand, starts server-side OAuth with one-use state bound to session and brand, verifies the callback and exchanges the code server-side. Resolve permitted Pages, tasks and linked Instagram IDs via [Page discovery](https://developers.facebook.com/docs/pages-api/getting-started/). Show names, icons and exact IDs before binding. Reject swapped, duplicate or unlinked pairs. Store scoped token references with identity, grants and expiry, using the correct token type for each endpoint. Test read access and publishing separately.
5. **Operate.** Run daily permission, validity and binding checks. Warn before known expiries. Disable a revoked target immediately and require reconnection. Reauthorising a different account invalidates pending approvals. Keep upload and publishing payloads out of logs. Support disconnect, deletion requests and periodic access review. An admin's site login and a brand's Meta grant are different things.

### Delivery adapters

Use the same scheduling and review policy for each channel. Set `SOCIAL_MODE=simulate` to replace all external writes with fixtures. A separate production switch, allowlisted brand/account and admin approval must all be present before a live write. Do not create temporary Meta containers while drafts wait.

| Target | Procedure and proof |
|---|---|
| Instagram image | Check `/{ig-id}/content_publishing_limit`. Create `POST /{ig-id}/media` with a fetchable `image_url`, caption and supported alt text. Store container ID. Confirm readiness, then `POST /{ig-id}/media_publish` with `creation_id`. Store media ID and query its permalink and timestamp. |
| Instagram Reel | Same sequence with `media_type=REELS`, `video_url`, supported cover settings and explicit feed-sharing choice. Poll `status_code` about once a minute for up to five minutes. Publish only on `FINISHED`. Reconcile `PUBLISHED`, handle `ERROR` or `EXPIRED` explicitly. Stop rapid polling on extended processing. |
| Instagram Story | Only for the approved sticker-free variant. Create a `STORIES` container with image or video and verify publication separately. Link-sticker requests create a manual task with an expiry and reminder. Do not send both. |
| Facebook Page image | `POST /{page-id}/photos` with final URL or bytes and caption. Retain photo ID and post ID when returned. Read back the published post, publication time and permalink. A link-first variant uses `/{page-id}/feed` with `link` and `message` instead. |
| Facebook Page Reel | `POST /{page-id}/video_reels` with `upload_phase=start`. Persist video ID and upload URL. Upload the file to the returned, verified Meta host. Finish with `upload_phase=finish`, `video_state=PUBLISHED`, video ID and approved description. Poll video status through the publishing phase and resolve the public URL. Upload success alone is insufficient. |
| Facebook Page Story | Use the [Page Stories sequence](https://developers.facebook.com/docs/page-stories-api/) with an unpublished photo followed by `photo_stories`, or a separate `video_stories` upload session. Store the resulting IDs, evidence and expected expiry. |

Implementation references — [Instagram publishing](https://developers.facebook.com/documentation/instagram-platform/content-publishing), [IG media requirements](https://developers.facebook.com/docs/instagram-platform/instagram-graph-api/reference/ig-user/media/), [Page photos](https://developers.facebook.com/docs/graph-api/reference/page/photos/), [Facebook Reels](https://developers.facebook.com/docs/video-api/guides/reels-publishing/). Recheck version-specific permissions and limits at rollout. Instagram documents 100 API posts per rolling 24 hours and containers expiring after 24 hours. Facebook documents 30 Page Reels per rolling 24 hours. Enforce account limits including manual additions and retries. Respect usage headers.

- **Shared output preset** — JPEG under 8 MB. MP4 at 1080 × 1920, progressive H.264, 4:2:0, fixed 30 fps, closed two-second GOP, 6–8 Mbps target, fast-start metadata, silent AAC-LC stereo 48 kHz at 128 kbps when an audio track is needed. Validate the exact container and decoded frames with ffprobe and FFmpeg.
- **Media access** — private originals, short-lived authenticated previews, separate HTTPS signed URLs for approved exports just before upload. Verify an unauthenticated external fetch, byte ranges, MIME type and crawler access. Keep the URL alive through ingestion, then let it expire. Never proxy arbitrary user URLs. Verify that the fetched bytes match the approved asset.
- **AI disclosure** — retain a per-asset origin and record the disclosure applied to each delivery. Verify `is_ai_generated` support for [IG media](https://developers.facebook.com/docs/graph-api/reference/shadow-ig-user/media) and [Facebook Reels](https://developers.facebook.com/docs/graph-api/reference/page/video_reels/). Use the applicable [Meta labelling guidance](https://about.fb.com/news/2024/04/metas-approach-to-labeling-ai-generated-content-and-manipulated-media/). If a required disclosure cannot be applied through an endpoint, block automated delivery and use a supported manual flow. Never conceal provenance.
- **Retries** — back off safe reads and confirmed transient rejections with jitter and provider delay guidance. Suggested limit five attempts within the delivery window. An uncertain create, publish or finish response becomes `unknown`. Reconcile using container or video state, remote IDs and recent account media. An ambiguous match requires human resolution. A confirmed failure can retry only the failed target. Invalid credentials, policy errors, wrong accounts or expired rights require intervention.
- **Reconciliation** — poll active deliveries, sync recent Page posts and IG media on a rolling overlap, and run a daily comparison against local history. Deduplicate by provider, account and remote ID. Import unmatched items as external. Never assume an empty page proves removal. Record last successful sync, coverage and outstanding uncertainties. A webhook may accelerate reconciliation once verified. Polling remains the recovery path.

## Admin and analytics boundaries

Use an established Next-compatible auth library with an allowlisted identity provider, verified identities, MFA and DB-backed membership. No public admin signup. Viewer can read authorised brand history. Editor can prompt and edit. Admin can approve, revoke, schedule and recover. Owner manages accounts, roles, spending limits and the kill switch. A solo owner may hold all roles. Recheck permissions server-side, require origin/CSRF protections, rate-limit costly actions, redact logs and apply private no-store responses. Never render prompts as raw HTML. Keep admin out of public navigation, sitemaps and indexing.

| Proposed surface | Contract |
|---|---|
| `GET /api/admin/social/posts` and `/posts/{id}` | Filtered cursor list, source evidence, authorised preview, revision history, approval and platform timeline |
| `POST /api/admin/social/generate` | Validate source, brand, mode, prompt, format, targets and budget. Return 202 and a job ID |
| `POST /api/admin/social/posts/{id}/revisions` | Expected revision, structured edits or selective regeneration. Return new revision or conflict |
| `POST /api/admin/social/posts/{id}/decisions` | Approve, reject, request changes or revoke. Require exact rendition digests, targets, schedule and idempotency key |
| `POST /api/admin/social/deliveries/{id}/actions` | Reconcile, retry known failure, cancel unsent or record evidence of manual completion. No arbitrary target or payload |
| `/api/admin/social/accounts/*`, `/settings/*` | Owner-only OAuth start, callback, health, disconnect, limits, pause and audit |
| `GET /api/social/published` | Only confirmed, active, public tile data by brand. Sthgilf reads server-to-server and caches a short-lived public projection. No tokens, signed originals, draft facts or reviewer data |
| Each site's `POST /api/social/events` | Allowlisted events and opaque campaign key. Validate key, placement and path. Reject arbitrary redirects. Aggregate locally and deliver counts to the admin over an authenticated channel |

Use the landing query only to resolve a known campaign. Strip arbitrary user-supplied tracking fields. Count guide landing, planner start and confirmed enquiry at their respective first-party boundaries. Count confirmations on successful server persistence, with idempotent event IDs. Prefer carrying the campaign key in the current interaction over cross-site identifiers. Record only permitted measurement. Dashboard totals should reconcile to event coverage. Restrict CSV access and neutralise spreadsheet formula prefixes. Insights failures must never block approved publishing.

## Delivery order

Each milestone can be reviewed independently. The following are proposed commands for the implementing agent to add, not commands available today.

| Milestone | Build | Exit test |
|---|---|---|
| 0 · Access and cost | Verify deployed domains, available runner, free quotas, storage, database isolation, font files, rights inventory and Meta account ownership. Begin account setup immediately. | Record each dependency, owner, access status and fallback. Simulation works without Meta. |
| 1 · Data and access | Add migrations, auth, memberships, snapshot adapters, live projections, shortlist, slots and simulation worker. | `npm run social -- plan --date YYYY-MM-DD --dry-run` shows six distinct slots on populated fixtures. Reruns are stable. Neither customer table is queried. |
| 2 · Creative slice | First build a Rome image, a London–Paris Reel, then the remaining four examples. Use fixture briefs, media and templates before enabling Workers AI. | Six previews and twelve platform payloads. Long names, accents, media probes, credits and reviewed source pointers pass. No paid calls. |
| 3 · Admin and approvals | Review, prompt studio, calendar, per-placement approvals, manual Story task, budget and history. | Two reviewers race, only one decision wins. Changing a caption invalidates its approval. No draft reaches the fake publisher. |
| 4 · Click paths | Both `/social` hubs, validated links, aggregate traffic, attributed planner and enquiry events. | A mobile user can find a named tile and reach the exact guide. No draft appears. Tests distinguish a direct visit from an assisted one. |
| 5 · Meta adapters | Test account discovery, token lifecycle, image/Reel upload, Story paths, readback, failure handling and reconciliation. | With owner-authorised test assets, verify one image and one Reel on each platform, then repeat binding checks for the second brand. Record IDs, screenshots and links in the private audit trail. |
| 6 · Live pilot | Seven simulated days, then one explicitly approved live post per brand. Check both accounts, link behaviour, disclosures and measurement. Ramp to the three daily slots per brand after review. | One simulated week gives 42 originals and 84 core delivery records if fully approved. No duplicate or unapproved sends. Admin can pause and recover one platform. |
| 7 · Optimise | Enable weekly ranking when traffic is sufficient. Review performance, test paid inserts within the approved trial cap and prepare ad-ready exports only on request. | Spending ledger reconciles. Admin records a continue, change or stop decision with observed traffic. |

### Test and operational checklist

- [ ] Unit tests cover the two site schemas, unknown paths, shortlist exhaustion, manual overrides, duplicate detection, UK clock changes, orphaned source, stale route facts, blocked price copy, prompt injection and deterministic link building.
- [ ] Integration tests use isolated Postgres fixtures. Exercise simultaneous scheduler runs, lease theft, crash after remote send, double approval, edit versus dispatch, atomic budget reservations, expired credentials, per-brand boundaries and immutable history.
- [ ] Golden media tests cover 4:5 and 9:16 crops, headline overflow, accidental AI text, a human in a background, licence hold, unreachable asset URL, wrong codec and overlong video. Inspect real files on a phone and desktop with keyboard-only approval.
- [ ] Fake Meta tests simulate `IN_PROGRESS`, `FINISHED`, `PUBLISHED`, `EXPIRED`, rate limits, auth revocation, accepted request with lost response, processing failure, delayed permalink, native duplicate and partial success. A missed approval and global pause each produce zero outgoing writes.
- [ ] A free-quota failure uses cleared assets and deterministic layouts or produces a visible gap. Paid mode defaults off. An attempted $20.01 combined spend is rejected, even across a month boundary or concurrent jobs.
- [ ] Add `npm run test:social`, `npm run test:social:integration` and `npm run social -- doctor`. In Syadiloh run existing `npm run test:travel`, `npx tsc --noEmit`, `npm run lint` and snapshot build. In Sthgilf run `npm test`, `npm run typecheck`, lint and snapshot build. Verify existing guide and enquiry behaviour.
- [ ] Dashboard alerts cover missed heartbeat, queue age, missing future slots, low free headroom, expiring grants, unknown sends and partial publications. Log correlation IDs, provider error categories and timestamps. No secrets, prompts or personal details in operational alerts.
- [ ] Rollback drill — turn off dispatch, pause the worker, allow outstanding reads to reconcile and inspect unknown writes. Revert the app without dropping audit data. Resume only after reviewing pending schedules. Public takedowns require a separate deliberate owner action.

**First implementation target** — A signed-in admin can select the Rome itinerary and London–Paris guide, generate one local preview of each format, approve paired targets and see a simulated Instagram success alongside a recoverable Facebook failure. Demonstrate this without a production token, external publish or paid inference before enabling live integrations.
