# Syadiloh and Sthgilf social publishing plan

**Goal** — Turn a useful holiday or flight idea into a visit to the exact guide, then a planner start or an enquiry. Measure the whole journey. Reach helps diagnose distribution. It cannot tell us whether people found the website useful.

**Status** — The [review pilot](pilot.md) covers both local and Vercel deployments, guide search, editorial publication, and the Rome and London–Paris examples. Meta delivery remains planned. No live accounts, jobs, paid services or ads are activated by this document. Start with the [engineering handoff](implementation.md#delivery-order) and use the [sample day](#one-day-of-content) for the first end-to-end test.

## Decisions and defaults

| Area | Decision |
|---|---|
| Ownership | One private panel inside Syadiloh at `/admin/social`. Two brands, two Facebook Pages, two linked Instagram Business accounts. Sthgilf lives in `../sthgilf.com`. |
| Cadence | Each day, **each brand** gets two separate image drafts and one Reel draft. Each has Instagram and Facebook versions. Six originals, up to 12 core publications per day, 180 originals and up to 360 publications in 30 days. |
| Safety | An admin must approve the exact version, destinations and timing. Missing approval leaves a gap. No fallback publishes on its own. |
| Cost | Pilot with zero incremental spend using an existing always-on server or available CI capacity. Then at most **US$20 total** across both brands for the first 2–3 months. No automatic monthly reset. Consider $50–100 only after results and a new budget decision. |
| Route selection | Admin shortlist initially. Later use aggregate route traffic with editorial control. Never claim a popularity ranking without evidence. |
| Proposed defaults | UK English, Europe/London, seven days a week, one optional Story per brand from the day's strongest post. No paid distribution, narration or music by default. |

### Daily rhythm

Generate three days ahead and replenish one day at a time. During warm-up, spread generation across free quota windows. Show gaps early and preserve room for manual prompt requests. Preview one full week in dry-run before turning on live dispatch.

| UK time | Syadiloh | Sthgilf | Reader action |
|---|---|---|---|
| 08:15 / 08:45 | A concrete short-break idea | One useful route comparison | Save a plan or open the guide |
| 12:30 / 13:00 | A family, couples or neighbourhood decision | A baggage, airport or transfer decision | Check a detail before choosing |
| 18:45 / 19:15 | A holiday in three scenes | From departure to arrival, with one planning tip | Explore the itinerary or compare options |
| 20:15 / 20:30 | Optional Story | Optional Story | Tap through to one guide |

Times are test slots, with Syadiloh first on each row. Keep regular delivery separate from ad hoc posts. A prompt can replace an unapproved slot or create a clearly labelled extra. Warn on collisions and require explicit confirmation for extras. A Story is a derivative with separate approval and tracking. It never displaces a core post.

## What to generate

### Syadiloh

Use the published catalogue in [the travel snapshot](../../content/travel/published.json) and [page contract](../../src/lib/travel/types.ts). The inspected snapshot contains 50 pages covering five countries, 15 destinations, ten itineraries, ten family guides and ten couples guides. Read the published version in production.

Treat a **package** as a suggested trip with a duration when supported, a base, two experiences, a pace and an invitation to tailor it. Use the itinerary's numeric `content.days` and the corresponding slice of `destination.days`. Match family and couples advice to the relevant published variant. Do not turn activities into paid inclusions or add hotels, transfers, fares, dates, availability, savings or ATOL claims. A future bookable offer needs a separate verified supply contract and expiry checks.

Propose three distinct places each day. Rotate between itinerary, family, couples, destination and country angles. Reserve a country guide for a real comparison of its listed children. Try a four-day destination cooldown across formats and 21 days for the same path + angle. With 15 destinations and three slots a day, a longer universal cooldown quickly exhausts the pool. Prefer an unused angle, then a shorter destination cooldown, then an explicit gap. Never relax accuracy, rights or approval checks.

### Sthgilf

The authoritative sibling for this work is `../sthgilf.com`. Its `content/flights/published.json` contains 152 pages including **113 route guides**, five departure hubs, 27 destination hubs and six continent hubs. Use only published `type=route` pages. Match a route within `content.routes` by origin and destination IDs. Keep route direction, city names and airports distinct. Use airport advice, onward travel, baggage or connection decisions. Exclude historical fare examples, departure schedules, unverified direct-flight claims, airline logos and urgency copy.

1. Import eligible routes into a searchable shortlist. Let the admin enable, rank, pin for a date or pause a route. Suggest 24–30 varied routes for review so a seven-day cooldown is possible. Preselect none as proven popular.
2. Before sufficient traffic, rotate by editorial weight and time since last appearance. Spread origins and destinations across the week. A city pair should appear at most once per seven days, including reserved slots. Warn if fewer than 21 routes are enabled.
3. After 28 complete days with usable data, rank weekly. Suggested score = 60% percentile of 28-day non-social human guide visits + 20% percentile of visits in the last seven days + 20% editorial priority scaled to 0–1. Compute percentiles within eligible routes, use the same traffic exclusions in both periods, break ties by oldest appearance then route ID. Reserve every fifth slot for exploration. Keep manual pins, holds and review.
4. Show the counts, window, exclusions and ranking reason. Suppress small buckets and fall back to editorial rotation if data is sparse or stale. Exclude staff, crawlers and tracked social traffic to reduce self-reinforcement. No personal booking or enquiry data enters the ranker.

### One day of content

All paths below exist in the inspected snapshots. These are editorial examples pending approval, including selection of the three routes.

| Slot | Hook on the creative | Payoff and destination |
|---|---|---|
| Syadiloh image 1 | Three days in Porto | Leave the first afternoon for one indoor stop and a long lunch. `/itineraries/portugal/porto/3-days` |
| Syadiloh image 2 | Can the buggy reach the beach? | Check beach access and facilities before picking a family base. `/holidays/spain/mallorca/family` |
| Syadiloh Reel | Rome in four unhurried days | Follow the trip from the Forum to the river. `/itineraries/italy/rome/4-days` |
| Sthgilf image 1 | Manchester to Tokyo | Landing late? Check the last train or bus from Haneda and Narita. `/flights/from/manchester/to/tokyo` |
| Sthgilf image 2 | Edinburgh to Amsterdam | Compare the onward rail trip if another Dutch airport appears in the search. `/flights/from/edinburgh/to/amsterdam` |
| Sthgilf Reel | London to Paris | Choose the arrival airport around the hotel and transfer. `/flights/from/london/to/paris` |

**Rome Reel, 16 seconds.** Open on an empty arch framing the Forum with the hook for two seconds. Cut to a Monti side street for three seconds, a shaded square near the Pantheon for three, and wind moving the trees at Villa Borghese for three. Follow reflections along the Tiber for three seconds. End with “See the four-day plan” for two seconds. Use verified shots for recognisable landmarks. An invented stone arch cannot stand in for the Colosseum.

- Instagram caption — “A morning at the Forum, a slow lunch in Monti and a whole afternoon left for the gardens. Which day would you keep free? Find ‘Rome in four days’ in our bio.”
- Facebook caption — “Leave room for Monti after the Forum. Here’s how to spread Rome’s sights over four days and finish with a walk by the Tiber.” Append the tracked itinerary link.
- Story — “Which afternoon would you choose?” with a garden and riverside split. Reserve space for a native “See the Rome itinerary” link.

**London–Paris Reel, 15 seconds.** Start with a suitcase wheel crossing a tiled floor for two seconds. Reveal an illustrative London–Paris arc for three seconds. Cut between train tracks and a coach window for four. Typeset “CDG · Orly · Beauvais” and “Check the journey to your hotel” for four seconds. End on the route-guide CTA for two. A route diagram represents a city pair, never a claim about nonstop service.

- Instagram caption — “A Paris weekend is short. Compare the trip from arrivals to your hotel before choosing an airport. Find ‘London to Paris’ in our bio.”
- Facebook caption — “Staying south of the Seine? Compare Orly with Charles de Gaulle, and include the coach transfer if you’re considering Beauvais.” Append the tracked route link.
- Story — “Flying to Paris? Check the transfer first.” Link sticker label “Compare Paris airports”.

## Creative system

The shared admin and creative layouts use [Syadiloh's palette](../../src/app/globals.css). Use ivory `#f2eff8` for the canvas, grape `#444054` for readable text, periwinkle `#a997df` for selected surfaces and coral `#fc7753` for small accents. Use the existing Fredoka sparingly for admin headings and Quicksand for controls. Public media uses **Quicksand Regular and Medium** with a tested sans fallback. No chunky display type, handwriting, brush strokes, artificial outlines or text drawn by a model. Brand names and domains always match the selected account. Differentiate Sthgilf with route lines and airport labels within the same system.

| Template | Composition | Guardrail |
|---|---|---|
| Holiday postcard | One full-bleed scene, small duration label and two-line headline on an ivory lower panel | Keep the landmark visible after crop |
| Decision card | Photo above one question and a practical answer in two short lines | One useful choice, no paragraph on the image |
| Route card | Origin and destination on distinct lines, fine vector arc, small arrival tip | Preserve long place names and accents |
| Reel and Story | Motion first, then two or three concise overlays and a final action | Preview feed crop, cover and native controls |

**Rendering contract.** Produce a typed React/HTML-like layout using [Satori](https://github.com/vercel/satori)'s supported CSS subset, export SVG, rasterise with [resvg](https://github.com/thx/resvg-js), then encode an sRGB JPEG with Sharp. Bundle licensed static TTF or OTF files with their licences. The sibling site's WOFF2 files are unsuitable as direct Satori inputs. Render at 1080 × 1350 for feeds, 1080 × 1920 for Stories and covers. Start with 72 px side padding, a maximum of two headline lines and a minimum 48 px headline at 1080 px. Measure real glyphs. Shorten or reflow on overflow, never crop words. Test contrast on the pixels behind text. Use the exact exported file in review.

**Motion.** Render actual 12–18 second vertical MP4s using a versioned shot list, timed transparent overlays from the same renderer, licensed moving footage, vector paths and FFmpeg. Vary shots and camera direction to reveal something specific. If only stills are available, use purposeful cuts, detail crops and animated route or itinerary graphics. Label this mode “Designed motion” in review. Do not simulate human movement with still warps. A place, view, train, boat or object carries the story. Generate empty scenes and reject human protagonists, faces, avatars, hands as the subject, fake signs, watermarks and unintended text. Keep audio silent unless separately rights-cleared. Keep essential material inside the central width, away from the right-side UI, top 15% and bottom 22%. Test physical devices.

**Asset policy.** Prefer original or cleared documentary photos and clips. Sthgilf's route data supplies facts, so it needs a separate asset library. Syadiloh's Commons records have mixed licences including ShareAlike. Save creator, source, exact licence/version, permitted placements, attribution, changes and expiry. Pre-clear commercial cropping, compositing, video, model input and advertising separately. Keep uncertain derivatives on hold. Include required credits in the approved payload, with a durable credit page where appropriate. Check each file's terms, including [attribution and ShareAlike conditions](https://creativecommons.org/licenses/by-sa/4.0/deed.en). Never assume a website photo is automatically cleared for every channel.

### Prompt studio

Choose brand, image or video, source guide, placements, audience, creative direction, treatment, time and budget mode. Allow source search from free text, then require a valid selection before making a factual claim. A blank prompt with a selected guide can use the daily planner. A free-form prompt should return a proposed brief, storyboard, captions, links and estimated cost before expensive rendering. Reuse this path for scheduled jobs with a pre-authorised zero-cost policy.

> Syadiloh · Video — Use the four-day Rome itinerary. Make it feel like a quiet Sunday. Start with the Forum and finish at the Tiber. Use places only, no people. Give me a 16-second Reel and a matching Story.

> Sthgilf · Image — For Manchester to Tokyo, show a late-evening railway platform with room for a title. Ask what happens after landing. Put the last-train tip in the caption.

The model receives allowlisted facts with IDs. Return structured copy and visual instructions. The renderer supplies every letter, logo, diagram and URL. Suggested background direction — “A quiet platform at blue hour, ordinary exposure, mixed practical light, weathered tiles, slight asymmetry, clear lower third. Empty scene. No legible signage, people, text, logos, exaggerated colour or glossy CGI.” For generated video, request one simple physical action per shot and a locked or gently moving camera. Keep the rest of the Reel designed. Flag AI contributions for disclosure and retain provenance.

## Generation budget and model choices

| Phase | Recommended tools | Spending rule |
|---|---|---|
| Free pilot | [Llama 3.3 70B Fast in JSON mode](https://developers.cloudflare.com/workers-ai/features/json-mode/) for briefs and captions. Cleared photos first, [FLUX.2 Klein 4B](https://developers.cloudflare.com/workers-ai/models/flux-2-klein-4b/) for missing backgrounds. FFmpeg for Reels. | Zero paid calls. Keep deterministic templates and approved media available when quotas run out. |
| First 60–90 days | Keep the free path. Test [Veo 3.1 Lite](https://docs.cloud.google.com/gemini/platform/models/veo/3-1-generate) for selected 4-second establishing shots. Compare [Gemini 3.1 Flash Image](https://docs.cloud.google.com/gemini/platform/models/gemini/3-1-flash-image) on difficult backgrounds. | Single shared $20 ceiling. Charge retries, manual requests and experiments against it. End date chosen at activation. |
| If traffic improves | Expand the winning formats. Compare Veo 3.1 Fast on shots where Lite visibly fails. Keep typography and final assembly deterministic. | Obtain a fresh cap and period for $50–100. No escalation triggered by quota or analytics. |

**Free allowance check.** [Workers AI pricing](https://developers.cloudflare.com/workers-ai/platform/pricing/) lists 10,000 neurons per day across the account, resetting at midnight UTC. For `@cf/meta/llama-3.3-70b-instruct-fp8-fast`, six briefs at 2,000 input and 600 output tokens each cost about 1,057 neurons. Ten 1 MP text-to-image outputs from `@cf/black-forest-labs/flux-2-klein-4b` add about 1,042 neurons. That is roughly 2,100/day before rerolls, larger outputs or other account usage. Verify access and real consumption on a Free account. Start with a 5,000-neuron internal daily ceiling or the lower available allowance. Stop on quota failure. A shared paid account without reliable headroom cannot guarantee zero cost. Verify the [4B model terms](https://huggingface.co/black-forest-labs/FLUX.2-klein-4B) and service terms.

**Paid experiment.** With provisional video-only rates of $0.05/s for 1080p Lite and about $0.101 per 2K Flash Image output, 40 four-second shots cost $8 and 40 backgrounds cost $4.04. Reserve $3 for inputs, retries and rounding. Leave $4.96 unallocated. Spread the 40 shots over the whole period, roughly three per week across both brands over 90 days. At the same rate, 60 Reels with one four-second shot each cost $12 in a 30-day month. The rest of each Reel is assembled locally. These are estimates based on [Google pricing](https://cloud.google.com/model-garden/pricing) and [video billing units](https://models.litellm.ai/models/veo-3.1-lite-generate-001). Verify model access, region, quota, duration/resolution combination and actual billing on one authorised test before scaling. If 1080p requires a longer clip, recalculate or use 720p for an inset. Include any incremental infrastructure costs in the cap. Paid ads have a separate **$0** budget.

## How viewers reach the websites

Each placement gets a single next step, one approved guide and its own tracking key. Never link to an unrelated homepage. Verify both canonical hosts at deployment. Syadiloh's [configured fallback](../../src/lib/travel/repository.ts) is `www.syadiloh.co.uk` despite the directory name. Sthgilf's fallback is `www.sthgilf.com`.

| Placement | Click path | Delivery |
|---|---|---|
| Instagram image and Reel | Name the exact tile in the last line and on the end card. Keep a permanent profile link to the brand's `/social` page. | Direct API. Standard captions cannot be relied upon for tappable URLs. [Meta's guidance](https://eventsmanager.facebook.com/business/learn/lessons/make-ig-posts) |
| Facebook Page photo | Short copy and direct tagged guide URL. Compare with a native link post using the guide's verified Open Graph preview. | Direct API. Test actual link behaviour on mobile. A link preview may replace the custom image. Approve that format separately. [Page posts](https://developers.facebook.com/docs/pages-api/posts/) |
| Facebook Reel | Put the guide name on the end card. Use a tested description link where supported and the Page website as fallback. | Direct API. Do not promise an active link until verified in the target account and client. |
| Organic Instagram Story | One 9:16 derivative with space for a native link sticker pointing to the tagged guide. | Default to a manual completion task. Admin downloads approved media, copies URL, adds the [link sticker](https://srt.facebook.com/help/instagram/192168966243613/) in Instagram, tests and records evidence. The [publishing API](https://developers.facebook.com/docs/instagram-platform/instagram-graph-api/reference/ig-user/media/) excludes stickers. Allow direct Story publishing separately when a profile CTA is sufficient. |
| Facebook Page Story | Match the campaign with a vertical cut. Use the Page website CTA or a verified native link option. | [Page Stories API](https://developers.facebook.com/docs/page-stories-api/) for supported direct formats. Use a manual task if a requested interactive feature is unavailable. |
| Paid Stories and Reels | A separate, ad-cleared 9:16 export with space for the website CTA. | Future only. [Meta Ads Manager](https://business-auth.facebook.com/business/learn/lessons/instagram-stories) with an explicit destination, objective, audience, start/end and lifetime spend. Organic approval never authorises spend. |

**Profile landing pages.** Add a fast, public, mobile-first `/social` on each site with a recognisable thumbnail, the exact post title and one guide button per tile. Show recent published items first, retain older ones in a searchable archive and hide withdrawn guides. Publish tiles only for confirmed posts, preflight the destination before dispatch and update the hub immediately on confirmation. Keep a static guide-directory fallback if the hub feed is down. Use small approved thumbnails, no tracking redirects to user-provided hosts and no draft data. Set each account's website once during onboarding. A shared bio visit alone cannot identify which post prompted it. Attribute the chosen tile as **assisted**, separate from direct Story visits.

**Attribution example** — `/itineraries/italy/rome/4-days?utm_source=instagram&utm_medium=organic_social&utm_campaign=syadiloh_rome_4d&utm_content=post42_r2_story`. Build links server-side. Use a different content key for each version and placement, including bio tiles. Keep the canonical URL and enquiry `sourcePath` clean. Carry a validated opaque campaign key separately through the existing planner and enquiry flows, subject to the sites' privacy choices. Never send email, dates, prompt text or booking details to social providers. Keep paid traffic in a separate channel.

### How to decide whether to scale

1. Test links on a phone before launch. Verify a Story click, a Facebook landing and a profile tile each reach the right page and can be counted separately. Exclude staff tests and known crawlers. Report unidentified traffic honestly.
2. For every placement capture the exact version, reach or views where available, saves, shares, link taps where exposed, tracked guide visits, planner starts and confirmed enquiries. Use [Meta Insights](https://developers.facebook.com/docs/insights/overview) when permitted. Record timestamp, source and coverage. Missing means unknown. Capture Stories while active and near expiry, other posts at 24 hours and seven days.
3. Primary comparison = tracked guide visits per 1,000 reached on the same platform and placement. Show raw visits if reach is missing or zero. Separately show planner starts per 100 attributed landings, enquiries and cost per attributed planner start. Never sum reach as unique people across platforms. Compare bio assists separately from direct links.
4. Run one controlled change at a time over matched weekdays, time slots and comparable destinations. First test a question vs a concrete itinerary hook. Next compare a direct Facebook link card with an image and caption link. Then test a four-second generated clip against designed motion. Keep the CTA and duration stable for the video test. Never publish near-identical copies back to back.
5. Suggested decision after four weeks of live data — compare at least ten eligible posts per variant and at least 30 tracked visits per arm. Look for a repeatable 20% lift in visits per 1,000 reached without worse planner conversion. Treat this as a spending heuristic, not statistical proof. If traffic is thin, extend the free test and inspect the click path. Scale only with admin agreement, no accidental publishes and a sustainable review time. Record weekly findings and spend.

## Admin experience

Use a grape navigation bar, ivory workspace, subtle periwinkle selection, generous previews and restrained coral actions. Keep the brand name, account handle, UK date/time and live or simulation mode visible at decision points. Use clear text and icons for every status, strong focus states and keyboard access. A phone reviewer should be able to play the actual Reel and inspect copy before acting.

| View under `/admin/social` | What the admin can do |
|---|---|
| Review | Filter by brand, date, placement, source, reviewer and issue. See the six daily slots, missing drafts, missed approvals and oldest pending items. Open a post beside its source facts and final media. |
| Create | Search guides or routes, write a prompt, compare variants, see quota and projected cost, generate a draft or replace a single scene. No publish action here. |
| Post detail | Switch Instagram and Facebook previews, play the final file, check cover and crop, inspect captions, credits, disclosure, alt text, URL and evidence. Edit, regenerate one layer, request changes, reject with reason or approve named targets for a specific time. |
| Calendar | Week/day views with platform badges and conflicts. Drag or pick a new time, then reconfirm affected approvals. “Publish now” is an explicit approval for immediate dispatch through the same queue. |
| History | One row per original, one status per account and placement. Expand to see approved snapshot, approver, attempts, IDs, permalinks, actual times, errors and manual evidence. Export filtered CSV. |
| Performance | Compare direct visits, assisted visits, planner starts and spend by brand, hook, format and destination. Show coverage and last sync alongside metrics. |
| Library and settings | Manage rights, route priorities, prompts, templates, account health, reconnect, budgets, schedules, paused targets and global stop. Restrict access by role. |

**Typical review.** A reviewer opens Rome, previews both captions and the actual Reel, clicks the itinerary, confirms the artwork and credits, then approves Instagram and Facebook for 18:45. The Story sticker remains a separate task. If Instagram publishes and Facebook fails, history shows “Partial” with the live Instagram link. Recovery touches Facebook only. An edit to the failed caption requires fresh approval for that destination and preserves Instagram's original published record.

**Coverage boundary.** Every pipeline attempt is recorded, including manual Story completion. Pull recent account media and Page posts where granted to detect external posts, reconcile IDs and flag missing or deleted items. Label external imports and unverified manual activity clearly. Show sync windows and inaccessible formats. Do not claim complete historical visibility for content Meta cannot return.

Next read the [implementation plan, release gates and test matrix](implementation.md).
