# Save The World, Bangladesh — REST API

Express 5 + TypeScript. Serves the portal's images and site content.

```
pnpm install          # from the repo root
pnpm dev              # tsx watch, http://localhost:4000
pnpm build && pnpm start
pnpm verify:catalog   # check the image catalog against storage
```

## Layout

```
src/
├── server.ts              process entry: binds the port, graceful shutdown
├── app.ts                 builds the Express app (no port — testable in-process)
├── config/                zod-validated env, API prefix
├── core/                  HttpError, response envelope, async handler
├── middleware/            error handler, 404, request validation
├── modules/               one folder per resource
│   ├── images/            catalog, repository, service, controller, routes
│   ├── navigation/
│   ├── media/
│   ├── site/
│   └── health/
├── routes/v1.ts           mounts the module routers
├── scripts/               operational checks
└── storage/images/        the image files (outside src/)
```

Each module is `data → repository → service → controller → routes`. Nothing
outside a module imports its internals, and adding a resource means one import
and one `use` in `routes/v1.ts`.

## Response shape

Success and failure each have one shape, so a client needs one unwrapper:

```jsonc
{ "data": { }, "meta": { } }            // 2xx
{ "error": { "code": "", "message": "", "details": [] } }  // 4xx, 5xx
```

## Endpoints

All under `/api/v1`.

| Method | Path                 | Returns |
| ------ | -------------------- | ------- |
| GET    | `/`                  | Resource index |
| GET    | `/health`            | Liveness, uptime, image-storage readability |
| GET    | `/images`            | Metadata for every image. `?tag=` and `?q=` filter |
| GET    | `/images/:id`        | Metadata for one image |
| GET    | `/images/:id/file`   | **The bytes.** This is what `src` attributes point at |
| GET    | `/navigation`        | Menu tree with each page's deep-linkable sections |
| GET    | `/media`             | Press coverage. `?kind=`, `?scope=`, `?limit=` |
| GET    | `/site`              | Name, description, contact, social links, languages |

`tag` is one of `brand`, `partner`, `social`, `ui`, `slide`, `kids`, `figure`,
`chart`. `kind` is `article`, `video` or `report`; `scope` is `national` or
`international`.

### Why metadata and bytes are separate resources

A page that needs an image's intrinsic size, alt text or licence credit asks
for `/images` once and gets all of it. The browser fetches `/images/:id/file`
and caches it for a month. Bundling the two would mean either re-sending
metadata with every byte or re-fetching bytes whenever metadata changes.

### Image delivery

`GET /images/:id/file` is served by `res.sendFile`, which supplies `ETag`,
`Last-Modified`, `304` responses to conditional requests, and range support.
On top of that each response carries:

- `Content-Type` from a closed allow-list in `image.mime.ts`, never sniffed
  from the extension, so an unexpected file in storage is never handed to a
  browser with a guessed type;
- `Cache-Control: public, max-age=2592000, stale-while-revalidate=86400`;
- `Content-Security-Policy: default-src 'none'`, which matters for SVG — a
  browser treats one as a document.

`compression` is on, and its default filter gzips SVG while leaving
already-compressed PNG and JPEG bytes alone.

### The catalog

`src/modules/images/image.catalog.ts` is the single source of truth: which
images exist, what they depict, and their intrinsic dimensions (read off the
files themselves).

`id` is the stable public handle; `file` is the name on disk. Keeping them
separate is deliberate. The legacy filenames were inconsistent — `Main21.png`
was referenced as `/main21.png`, which only resolved because the dev machine
had a case-insensitive filesystem, and `logofig copy.png` carried a space.
Files can now be renamed or re-encoded without changing a single URL.

`pnpm verify:catalog` checks the catalog against storage in both directions
and exits non-zero on drift, so it can gate a build:

```
storage:  .../backend/storage/images
catalog:  61 entries
on disk:  61 files

OK - every catalog entry resolves and every file is served.
```

## Configuration

Every variable has a working default; see `.env.example`. The ones worth
knowing:

| Variable            | Default          | Notes |
| ------------------- | ---------------- | ----- |
| `PORT`              | `4000`           | |
| `IMAGE_STORAGE_DIR` | `storage/images` | Relative paths resolve against the package root, **not** the working directory |
| `CORS_ORIGINS`      | *(empty)*        | Leave empty when the frontend proxies `/api/v1/*`; the browser then makes same-origin requests |
| `IMAGE_CACHE_MAX_AGE` | `2592000`      | 30 days |
| `LOG_FORMAT`        | `dev`            | `none` disables request logging |

Invalid configuration fails at startup with the offending keys named, rather
than surfacing as a confusing runtime error.

## Security notes

- `:id` is validated against `^[a-z0-9][a-z0-9-]*$` at the edge, so a path
  separator or `..` is a 400 before the filesystem layer is reached.
- `resolveFile` additionally resolves each path and asserts it stays under the
  storage root, so a hand-edited catalog entry cannot escape it either.
- `helmet` is on. Its document CSP is off (no HTML is served from here) and
  Cross-Origin-Resource-Policy is `cross-origin`, which is required for the
  frontend to embed these images when it runs on a different origin.
