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

## Hosting the bytes elsewhere

On a platform with no persistent disk (Vercel, Cloud Run), the files cannot
live here. Point the API at object storage instead — no code change:

```bash
VIDEO_PUBLIC_BASE_URL=https://storage.googleapis.com/<bucket>/videos
```

`GET /videos/:id/file` then answers `302` with a `Location` header, and the
browser makes its range requests directly against that origin. For a URL that
does not follow `<prefix>/<filename>` — Firebase's download links carry a
token — set `publicUrl` on the record in `src/modules/videos/video.catalog.ts`
instead; it wins over the prefix.

### Firebase Storage

```bash
npm i -g firebase-tools
firebase login
firebase init storage          # pick the project
```

Upload through the console (Storage → Upload file) or with `gsutil`, then take
the file's **Download URL** and set it as `publicUrl` on the catalog record.
Firebase Storage honours `Range`, so seeking works.

Make the object publicly readable, or the player gets a 403. In the Firebase
console that is Storage → Rules:

```
match /videos/{file} {
  allow read: if true;
}
```
