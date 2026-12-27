# Social studio pilot

One panel at `/admin/social` runs inside Syadiloh. It manages two brands. Guide publication can write real website pages. Social approval only records a decision. Meta delivery and ad spend are disabled. Hosted scheduling creates drafts for admin review.

## Run the demo locally

Use Node 24. Install dependencies with `npm ci` and put the worker variables below in a private `.env.social`. Start `npm run social:pilot` and open [Social Studio](http://127.0.0.1:3120/admin/social). The launcher starts a loopback-only Next server and the worker. This instance has no sign-in. Use hosted mode for remote admin access.

### Review workflow

1. Choose **Create post** and paste a guide URL, such as `https://www.syadiloh.com/itineraries/italy/rome/4-days` or `https://www.sthgilf.com/flights/from/london/to/paris`. Search by destination, flight route or airport code if you do not have the URL. URLs resolve against the published catalogue or studio guides. Run `npm run social:sync` to refresh the published catalogue from both repositories.
2. Give creative direction if desired. Try “Start on lilac side streets at dusk, then follow reflections along the Tiber and finish at Castel Sant’Angelo.” An optional headline overrides model copy. Gemini reads the page’s main content and the prompt and returns a validated storyboard. Review place, price and service claims in the creative and captions. The worker drops price badges without a matching excerpt from the guide.
3. The worker requests three illustrations in parallel and optionally a separate cover. Each request includes a text-free reference from the original travel posters. Remotion uses their full-width scenes, pastel skies and centered Quicksand typography. Remotion renders a 15-second 1080×1920 MP4 at 30 fps and a 1080×1350 PNG. Switch between the files in the preview and download either. Older sample media retains its original format.
4. If an art request fails, the worker uses an existing illustration and marks the affected scenes. Select **Retry generation** to fill those scenes after resolving the provider issue. Open **Guide & creative brief** to regenerate individual scene artwork while reusing the other assets. Gemini failures leave the job available for retry. Provider quota messages appear in the studio. There are no studio credits.
5. Review and publish new website guides separately. For private guides the worker uses the submitted text, and publication is required before post approval. Post approvals record channel selections for review.

### Configure generation

Put these variables in `.env.social` for local use or inject them into the **worker** on the hosted server. With the Vercel Daemon, add the generation variables to the same Syadiloh project as the web and queue settings. The local worker reads them from `.env.social`.

| Variable | Value |
| --- | --- |
| `SOCIAL_GEMINI_API_KEY` | A key for a free-tier Gemini API project from Google AI Studio. The worker sends guide content and creative direction. |
| `SOCIAL_GEMINI_MODEL` | Optional. Defaults to `gemini-3.1-flash-lite`. |
| `CF_ACCOUNT_ID` | Cloudflare account ID from the Cloudflare dashboard. |
| `CF_AI_TOKEN` | Cloudflare dashboard’s Workers AI API token template scoped to that account. For a custom token, use Workers AI Read and Edit. |
| `SOCIAL_CACHE_DIR` | Optional absolute directory on a persistent worker volume. Defaults to `.social-pilot/ai-cache`. |
| `SOCIAL_CHROME_PATH` | Optional absolute path to Chrome or Chromium. Omit to let Remotion install its browser. |
| `SOCIAL_SOUNDTRACK_MP3` | Optional absolute path to an authorised MP3. The worker fades it in and out. Without it the Reel is silent. |

Use a Cloudflare Workers Free account and a Gemini project without paid billing for a no-spend pilot. Cloudflare Workers Free has a shared daily allowance that resets at midnight UTC. Google’s limits vary by project and model. Check the [Cloudflare allowance](https://developers.cloudflare.com/workers-ai/platform/pricing/), [Gemini prices](https://ai.google.dev/gemini-api/docs/pricing#gemini-3.1-flash-lite) and [Remotion license](https://www.remotion.dev/docs/license) for your team. The worker uses [FLUX.2 klein 4B](https://developers.cloudflare.com/workers-ai/models/flux-2-klein-4b/).

Storyboard cache keys include canonical guide identity, extracted text, prompt, headline and model. Image keys include the complete styled prompt and image model. Use a single worker per cache directory. Keep the cache private and persist it between deployments. Failed image responses and presets are never cached as AI images. Changing a prompt creates a variation. Repeating it reuses successful stages when the source and model settings match.


## Deploy from one Vercel project

Syadiloh's website and `/admin/social` share one Next.js app. The same Vercel deployment builds the `social-renderer` Daemon declared in `vercel.json`. It runs Chromium and Remotion in the background and shares the project's environment variables. Cloudflare Workers AI supplies the illustrations over HTTPS. See the [Vercel Daemons overview](https://vercel.com/docs/daemons).

1. **Apply the studio schema.** Use an isolated pooled PostgreSQL database or schema. The migration also adds the generation cache to existing pilot databases. Run these commands privately from Syadiloh.

   ```sh
   psql "$SOCIAL_DATABASE_URL" -v ON_ERROR_STOP=1 -f scripts/social.sql
   npm run social:access -- developer reviewer
   ```

   The web and daemon use the same `SOCIAL_DATABASE_URL`. Give the runtime role select and update access to `social_state`, select and insert access to `social_media`, and select, insert and delete access to `social_generation_cache`. Keep the website's existing `DATABASE_URL` as configured.

2. **Set production variables in the existing Syadiloh Vercel project.** Keep the existing website variables. Add `SOCIAL_PILOT=hosted`, `SOCIAL_DATABASE_URL`, `SOCIAL_ORIGIN`, `SOCIAL_ADMINS` and `SOCIAL_SESSION_SECRET`. The origin is the exact HTTPS domain admins visit, without a trailing slash. Add `CF_ACCOUNT_ID`, `CF_AI_TOKEN` and `SOCIAL_GEMINI_API_KEY` to the same project environment. Use the same Gemini key if it is already in a separate website variable. Share only each admin's individual access key with them.

3. **Deploy the Syadiloh project as usual.** The daemon starts at zero instances on the first deployment. In the project's **Daemons** dashboard, scale `social-renderer` to one instance near the database. Open `/admin/social` and submit a test campaign. The daemon records output and errors in the existing queue. Scaling to zero outside demo hours saves provisioned memory. Vercel Daemons are in public beta, run in Production and eligible custom environments, and consume compute quota while running. Ordinary Preview deployments do not start a daemon. See [limits and billing](https://vercel.com/docs/daemons/limits).

The daemon persists the most recent 256 cached storyboard and artwork results of up to 1 MB each in PostgreSQL. A temporary image filesystem is used for rendering. Vercel daemon images receive runtime environment variables from the project. `.env` and `.env.social` are local files and are excluded from the container build context.

### Daily scheduling

Vercel invokes `/api/social/cron` once per UTC day during the 08:00 hour. Set the project’s Production `CRON_SECRET` so Vercel can authenticate the request. The route queues two campaigns per brand in one database transaction. Repeat invocations on the same UTC day return without creating drafts. The daemon creates one Reel and promo image per campaign and sends both to review.

Guides with no associated draft come first within each brand. The scheduler rotates least recently used guides after covering the catalogue. Manually created drafts also count toward coverage, and editors can create manual variations for any guide. Published studio guides are eligible immediately on the next run. Refresh the catalogue with `npm run social:sync` and deploy it to include guides published through the source repositories.

### Optional guide publishing

Keep `SOCIAL_PUBLISH` unset for review-only demos. To enable real Syadiloh guide publication, set it to `1` in the Syadiloh project. For Sthgilf, deploy the approved-guide endpoint to the existing Sthgilf project. Apply `../sthgilf.com/scripts/social-guides.sql` to its isolated `SOCIAL_GUIDE_DATABASE_URL`. Set `STHGILF_PUBLISH_TOKEN` to the same generated value in both projects, and set `STHGILF_PUBLISH_URL=https://www.sthgilf.com/api/social/guides` in Syadiloh. Keep previews isolated from production publishing and databases.

For an existing self-hosted worker or CI setup, use `npm run social:worker` for interactive generation or `npm run social:drain` to drain available jobs once. Set `SOCIAL_PILOT=hosted` and the same database URL. Keep the daemon at zero instances when testing a separate worker.

### Pilot limits and maintenance

- The worker reports provider errors. Use provider dashboards to view remaining allowances. Images and the Reel are stored privately. The queue is paginated and media accumulates against the database plan’s storage allowance. Each served file must fit within 4 MB for [Vercel function responses](https://vercel.com/docs/functions/limitations). Back up both databases before maintenance. Published Syadiloh guides depend on the studio state row.
- Local data lives under `.social-pilot/` or `SOCIAL_DATA_DIR`. Stop the launcher before backing up this folder. The existing SQLite queue is read on first use. Local approvals and media are separate from hosted state.
- Run `npm run social:sync` with both repositories alongside each other after publishing snapshot changes. Review and commit `content/social/catalogue.json` and `content/social/guides.json`. Redeploy the web project and refresh the worker. Existing posts retain source facts. New studio guides appear directly from the database.
- Run `npm run test:social` for access, limits, sources, guide publishing, state transitions and images. `SOCIAL_TEST_VIDEO=1 npm run test:social` also encodes and probes the example videos. With `SOCIAL_TEST_REMOTION=1 npm run test:social`, the suite also renders and probes a real Remotion export using simulated provider responses. See [the engineering plan](implementation.md) for the subsequent Meta integration.
