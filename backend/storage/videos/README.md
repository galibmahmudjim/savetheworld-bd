# Video storage

Files here are served by the API at `GET /api/v1/videos/:id/file`, with range
support so a browser fetches only the segment it is about to play.

They are **not committed**. The story film alone is ~159MB, which would bloat
the repository permanently and is hard to remove from history afterwards.

## Required files

Every entry in `src/modules/videos/video.catalog.ts` needs its `file` present
here. Today that is:

| file | size | source |
|---|---|---|
| `shuddho-batash-bangla.mp4` | ~159MB | the "শুদ্ধ বাতাস" story film |

Run `pnpm verify:catalog` from the repo root to check what is missing.

## Deploying

Pick whichever fits the host:

- **Ship with the image** — copy the files into this directory during the
  build (a `COPY` step, or a `curl` from wherever the masters live).
- **Mount a volume** — point `VIDEO_STORAGE_DIR` at it. The path may be
  absolute; it is resolved against the package root only when relative.
- **Object storage (S3, GCS, Firebase Storage)** — the filesystem is isolated
  behind `src/modules/videos/video.repository.ts`. Changing `resolveFile` to
  return a signed URL and having the controller redirect to it is a change to
  those two files; nothing else in the module, and nothing in the frontend,
  needs to know. Note that whatever serves the bytes must honour `Range`
  requests, or seeking breaks and iOS Safari will not start playback.
