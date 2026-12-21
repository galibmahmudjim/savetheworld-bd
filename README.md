# Save The World, Bangladesh

A plastic pollution awareness portal, developed as a research collaboration
between the University of Dhaka and East West University, Bangladesh.

Split into two deployable packages:

```
frontend/   Next.js 14 app router — pages, slides, styling
backend/    Express 5 REST API — image delivery and site content
```

## Running it

Requires Node 20+ and pnpm.

```bash
pnpm install     # installs both packages
pnpm dev         # starts API on :4000 and the app on :3000, in parallel
```

Open <http://localhost:3000>. Individually:

```bash
pnpm dev:backend     # API only
pnpm dev:frontend     # app only (needs the API running)
pnpm build            # backend tsc, then next build
pnpm typecheck        # both packages
pnpm verify:catalog   # image catalog against the files on disk
```

**The API must be running for the frontend to build or serve.** That is the
trade of a decoupled backend: the root layout fetches the image catalog,
navigation and site config from it. `pnpm dev` and `pnpm build` are ordered so
this holds, but a bare `next build` against a stopped API will fail at page
data collection.

## How images are served

Every image is served by the API. None sit in `frontend/public`.

```
frontend/public/        fonts only
backend/storage/images/ all 61 image files
```

A figure is referenced by catalog id, never by filename:

```tsx
import { IMAGE } from "@/lib/api";

const IMAGES = [{ id: IMAGE.slideWaterwayPollution }];
```

which resolves to `/api/v1/images/slide-waterway-pollution/file`.

### The request path

```
browser ──▶ Next.js :3000 ──▶ Express :4000 ──▶ backend/storage/images/
            (rewrite in          (catalog lookup,
         next.config.mjs)      allow-listed mime type,
                                ETag, 30-day cache)
```

Next proxies `/api/v1/*` to the API, so image URLs stay **relative**. That is
what lets the same path work in `next/image`, in a plain `<img>` and inside
`url()` in a stylesheet — none of which can read an environment variable — with
no CORS configuration and no preflight on image loads.

`next/image` still optimizes and resizes on top of this, which matters: the
largest source file is a 15.7 MB PNG that comes back at roughly 600 KB.

Set `NEXT_PUBLIC_API_PATH` to an absolute URL to bypass the proxy and serve
images straight from the API or a CDN; `next.config.mjs` then adds the matching
`images.remotePatterns` entry on its own.

### Where an image's alt text and size come from

The API, not the component. The root layout fetches `GET /api/v1/images` once
per revalidation window and hands the catalog to `ImageCatalogProvider`, so
every figure resolves its alt text, intrinsic dimensions, object-fit and
licence credit from one shared copy and no individual image waits on the
network.

This replaced per-component copies that had already drifted: `Main21.png`
appears on three slides and each had written its own alt text, and the Kids'
Corner figures were rendered at a hardcoded 1200×600 that matched none of the
artwork.

Adding an image is two steps: drop the file in `backend/storage/images/`, add
an entry to `backend/src/modules/images/image.catalog.ts`. Then
`pnpm verify:catalog`.

## Frontend layout

```
frontend/
├── app/                    routes (app router)
│   ├── layout.tsx          fetches catalog + navigation + site config
│   ├── Main/ Home/ 3R/ ... page decks
│   └── media/              server-rendered, reads GET /media
├── components/
│   ├── images/             ApiImage, ImageCatalogProvider
│   ├── slides/             Slide, SlideDeck, SlideFigure
│   └── header, navtab, Footer
├── lib/api/                the API client
│   ├── config.ts           where the API is, from server and browser
│   ├── client.ts           typed fetch, envelope unwrapping, ApiError
│   ├── image-ids.ts        catalog ids as symbols — typos are compile errors
│   └── images|navigation|media|site.ts
└── public/font/            self-hosted webfont
```

## Configuration

Both packages run on defaults with no `.env` at all. See
`backend/.env.example` and `frontend/.env.example` for what can be overridden;
`backend/README.md` documents the API's variables in detail.
