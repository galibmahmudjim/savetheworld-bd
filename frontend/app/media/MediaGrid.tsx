import type { MediaItem } from "@/lib/api";

/**
 * Press-coverage tiles.
 *
 * The list arrives from `GET /api/v1/media`; this component only lays it out.
 * Previously the same data was a 100-line literal inside the page, in which
 * four entries shared `id: 13` (so React rendered them under duplicate keys),
 * eleven were titled "Example Title 5", and every placeholder thumbnail pointed
 * at `via.placeholder.com`, which no longer resolves.
 */

const KIND_LABEL: Record<MediaItem["kind"], string> = {
  article: "Article",
  video: "Video",
  report: "Report",
};

function Thumbnail({ item }: { item: MediaItem }) {
  if (item.thumbnailUrl === null) {
    // No thumbnail is recorded for this entry. A labelled placeholder beats a
    // broken image icon, and it keeps the tiles the same height.
    return (
      <div className="media-tile__placeholder" aria-hidden="true">
        {KIND_LABEL[item.kind]}
      </div>
    );
  }

  /*
    Thumbnails are hotlinked from a range of third-party news domains, so
    next/image would need a `remotePatterns` entry per publisher and would break
    whenever one changes. These are not ours to re-host through the image API
    either. A plain <img> is the right call here; it is lazy-loaded and sized to
    avoid layout shift.
  */
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={item.thumbnailUrl}
      alt=""
      width={300}
      height={150}
      loading="lazy"
      decoding="async"
      referrerPolicy="no-referrer"
      className="media-tile__image"
    />
  );
}

export default function MediaGrid({
  items,
}: {
  items: readonly MediaItem[];
}) {
  return (
    <ul className="media-grid">
      {items.map((item) => (
        <li key={item.id} className="media-tile">
          <a
            href={item.url}
            target="_blank"
            rel="noopener noreferrer"
            className="media-tile__link"
          >
            <Thumbnail item={item} />

            <p className="media-tile__title">
              {/* The recorded title for some entries was a placeholder; the
                  publisher's name is the only thing actually known about
                  those, so it stands in rather than inventing a headline. */}
              {item.title ?? `${item.publisher}: ${KIND_LABEL[item.kind]}`}
            </p>

            <p className="media-tile__meta">
              {item.publisher}
              <span aria-hidden="true"> · </span>
              {KIND_LABEL[item.kind]}
            </p>
          </a>
        </li>
      ))}
    </ul>
  );
}
