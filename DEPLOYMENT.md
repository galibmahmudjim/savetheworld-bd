# Deployment

Two Vercel projects from this one repository, plus object storage for the
video. The order matters — see the warning under step 3.

## 0. Prerequisites

```bash
npm i -g vercel
vercel login
```

## 1. Upload the video

The film is ~159MB and is deliberately not in git. It cannot live on Vercel
either: a function bundle is capped at 250MB and has no persistent disk.

Upload `shuddho-batash-bangla.mp4` to Firebase Storage (or GCS, S3, R2) and
note its public URL. Details, including the Firebase rules needed to make it
readable, are in `backend/storage/videos/README.md`.

## 2. Deploy the backend

| setting | value |
|---|---|
| Root Directory | `backend` |
| Framework | Other (Vercel detects Express) |

Environment variables:

```
NODE_ENV=production
LOG_FORMAT=none
VIDEO_PUBLIC_BASE_URL=https://storage.googleapis.com/<bucket>/videos
CORS_ORIGINS=https://<your-frontend-domain>
```

`VIDEO_PUBLIC_BASE_URL` is what makes this deployable — `/videos/:id/file`
redirects to object storage instead of streaming from a disk that is not
there. Without it the endpoint 404s in production while working locally.

The 74MB of images ship inside the function bundle; `backend/vercel.json`
lists them under `includeFiles`, because Vercel's file tracing cannot see a
path that is computed at runtime from the catalog.

Note the deployment URL — step 3 needs it.

## 3. Deploy the frontend

| setting | value |
|---|---|
| Root Directory | `frontend` |
| Framework | Next.js (auto-detected) |

```
API_ORIGIN=https://<your-backend-deployment>
```

> **The backend must be deployed and reachable first.** The frontend's pages
> are statically generated, and that generation fetches the API. With no
> reachable `API_ORIGIN` the build fails with
> `ApiError: Could not reach the API` — not at runtime, during the build.

Optionally also set:

```
NEXT_PUBLIC_API_PATH=https://<your-backend-deployment>/api/v1
```

That takes image bytes out of the frontend's proxy so browsers fetch them
straight from the backend. `next.config.mjs` adds the matching
`images.remotePatterns` entry on its own.

## 4. Check it

```bash
curl -I https://<frontend>/Main                       # 200
curl -I https://<backend>/api/v1                      # 200
curl -I https://<frontend>/api/v1/images/kids-poster/file   # 200, image/png
curl -I https://<frontend>/api/v1/videos/shuddho-batash-bangla/file  # 302
```

Then open Kids' Corner and scrub the video. If seeking does nothing, whatever
is hosting the file is not answering `Range` requests.

## Known rough edges

- **Build needs a live API.** Every frontend rebuild depends on the backend
  being up. Marking the API-backed pages `dynamic` would remove that coupling
  at the cost of static generation; it is a content decision, so it has been
  left alone.
- **Images are heavy.** 74MB across 61 files, with single PNGs at 15MB and
  12MB. `next/image` optimises on delivery but still fetches the full
  original to do it. Re-encoding them would cut both bundle size and cost
  substantially.
- **Images sit in the function bundle.** Fine at 74MB against a 250MB limit,
  but if more are added they belong in object storage next to the video. The
  mechanism already exists for video; `image.repository.ts` would need the
  same treatment.
