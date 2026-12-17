# YourTour

An interactive travel-discovery platform that helps people explore curated
destinations on a 3D globe, understand what a visit may require, estimate an
origin-aware budget and ask destination-specific planning questions.

## Prerequisites

- Node.js `>=22.13.0`

## Quick Start

```bash
npm install
npm run dev
npm run build
```

## Catalogue and release checks

Edit countries and their nested destinations in `app/catalogue.json`. Keep IDs stable because saved trips, favorites, links and the image manifest use them. Prices are in NGN. Set `countryEstimate` when the daily cost uses a country average. Use three-letter months separated by a spaced em dash for the best travel season, for example `Nov — Apr`.

Run `npm run catalogue:check` after edits. Both builds run this validation. For a local production check with Chrome installed, run:

```bash
npm run build:vercel
npm run test:browser
```

The browser suite starts a loopback server and uses fresh profiles. It prints homepage response time, largest contentful paint, accumulated layout shifts and image transfer bytes. The two widths share a server cache. Run `npm test` separately for the Vinext build and rendering tests.

Production browser events appear in the server logs under `yourtour`. The metrics endpoint accepts page categories, timing values and error counts. Each event type is sampled once per document. The payload excludes user messages, trip details and URL parameters.

## Travel assistant

Open the guide from the home navigation or a destination page. The destination
entry point includes your current trip estimate. Replies use the curated guide
by default. To enable Groq, set these server-only variables in `.env.local`
or in the hosting environment and restart the app.

```text
GROQ_API_KEY=your_server_side_key
GROQ_MODEL=openai/gpt-oss-120b
```

`GROQ_MODEL` is optional. Groq takes priority over the existing OpenAI
configuration. The configured provider receives the question, up to eight
recent messages and relevant destination and trip context. If the provider
cannot start a reply, the guide uses the local catalogue. A partial reply
offers a retry instead of combining answers from different sources.

This starter does not use `wrangler.jsonc`.

## Included Shape

- edit site code under `app/`
- `.openai/hosting.json` declares optional Sites D1 and R2 bindings
- `vite.config.ts` simulates declared bindings for local development
- `db/schema.ts` starts intentionally empty
- `examples/d1/` contains an optional D1 example surface
- `drizzle.config.ts` supports local migration generation when needed

## Useful Commands

- `npm run dev`: start local development
- `npm run build`: verify the vinext build output
- `npm test`: build the starter and verify its rendered loading skeleton
- `npm run db:generate`: generate Drizzle migrations after schema changes

## Learn More

- [vinext Documentation](https://github.com/cloudflare/vinext)
- [Drizzle D1 Guide](https://orm.drizzle.team/docs/get-started/d1-new)
