"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { imageUrl } from "@/lib/api";
import { useImageCatalog } from "@/components/images/ImageCatalogProvider";

/**
 * A figure declared by a slide.
 *
 * Only the catalog id is required; alt text, intrinsic size, object-fit and
 * licence credit all come from the API. `alt` and `fit` are here as overrides
 * for the rare case where the surrounding copy calls for something different.
 */
export type SlideImage = {
  id: string;
  alt?: string;
  fit?: "cover" | "contain";
};

type Props = {
  images: readonly SlideImage[];
  /** Milliseconds between automatic cross-fades. 0 disables cycling. */
  interval?: number;
  priority?: boolean;
  /**
   * Size the figure from the artwork itself instead of a fixed aspect-ratio
   * box. The Kids' Corner illustrations range from 1.78:1 to 3.40:1, so a
   * shared box would either crop them or leave wide empty bands.
   */
  natural?: boolean;
};

/**
 * The image panel of a slide.
 *
 * Every one of the 19 slide components used to declare its own identical
 * `CarouselComponent`, each nesting a second `react-material-ui-carousel`
 * inside the deck's carousel purely to cross-fade one or two static images.
 * Several of them also gave sibling `<div>`s the same `id="leftFigHome"`,
 * which is invalid HTML and meant the `getElementById` lookup in those files
 * only ever found the first one.
 *
 * This renders a plain cross-fade instead: no nested carousel, no duplicate
 * ids, and no JS at all when there is only a single image.
 */
export default function SlideFigure({
  images,
  interval = 7000,
  priority = false,
  natural = false,
}: Props) {
  const catalog = useImageCatalog();
  const [active, setActive] = useState(0);

  // Figures whose id is missing from the catalog are dropped rather than
  // rendered as a broken box, so `resolved` -- not `images` -- drives both the
  // cross-fade timer and the markup.
  const resolved = images.flatMap((image) => {
    const record = catalog.get(image.id);
    if (!record) {
      if (process.env.NODE_ENV !== "production") {
        console.warn(`[SlideFigure] no catalog entry for image id "${image.id}".`);
      }
      return [];
    }
    return [
      {
        id: record.id,
        src: imageUrl(record.id),
        alt: image.alt ?? record.alt,
        fit: image.fit ?? record.fit,
        width: record.width,
        height: record.height,
        credit: record.credit,
      },
    ];
  });

  const countRef = useRef(resolved.length);
  countRef.current = resolved.length;

  useEffect(() => {
    if (countRef.current < 2 || interval <= 0) return;

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    if (prefersReducedMotion) return;

    const timer = window.setInterval(() => {
      setActive((current) => (current + 1) % countRef.current);
    }, interval);

    return () => window.clearInterval(timer);
  }, [resolved.length, interval]);

  if (resolved.length === 0) return null;

  if (natural) {
    const image = resolved[active] ?? resolved[0];
    return (
      <div className="slide__figure slide__figure--natural">
        <Image
          src={image.src}
          alt={image.alt}
          width={image.width}
          height={image.height}
          sizes="(max-width: 900px) 94vw, 86vw"
          priority={priority}
          className="w-full h-auto"
        />
      </div>
    );
  }

  return (
    <div className="slide__figure">
      {resolved.map((image, index) => (
        <Image
          key={image.id}
          src={image.src}
          alt={image.alt}
          fill
          sizes="(max-width: 900px) 92vw, 52vw"
          priority={priority && index === 0}
          style={{
            objectFit: image.fit,
            opacity: index === active ? 1 : 0,
            transition: "opacity 600ms cubic-bezier(0.22, 0.61, 0.36, 1)",
          }}
        />
      ))}

      {resolved[active]?.credit ? (
        <a
          className="slide__credit"
          href={resolved[active]!.credit!.href}
          target="_blank"
          rel="noopener noreferrer"
        >
          {resolved[active]!.credit!.label}
        </a>
      ) : null}
    </div>
  );
}
