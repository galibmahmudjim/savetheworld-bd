"use client";

import Image from "next/image";
import { imageUrl } from "@/lib/api";
import { useCatalogImage } from "./ImageCatalogProvider";

type Props = {
  /** Catalog id; see `lib/api/image-ids.ts`. */
  id: string;
  /**
   * Overrides the catalog's alt text. Pass `""` for a decorative image, which
   * also sets `aria-hidden`.
   */
  alt?: string;
  className?: string;
  /** Rendered at an explicit box size instead of the intrinsic one. */
  width?: number;
  height?: number;
  sizes?: string;
  priority?: boolean;
  /** Fills the nearest positioned ancestor rather than sizing itself. */
  fill?: boolean;
  style?: React.CSSProperties;
};

/**
 * An image served by the REST API.
 *
 * Takes a catalog id and resolves the URL, alt text and intrinsic dimensions
 * from it, so a caller cannot forget the dimensions that `next/image` needs to
 * reserve layout space, nor drift from the alt text the API records.
 *
 * Renders nothing when the id is unknown: a single missing figure should not
 * take a page down, and the console warning says exactly which id to fix.
 */
export default function ApiImage({
  id,
  alt,
  className,
  width,
  height,
  sizes,
  priority = false,
  fill = false,
  style,
}: Props) {
  const image = useCatalogImage(id);

  if (!image) {
    if (process.env.NODE_ENV !== "production") {
      console.warn(`[ApiImage] no catalog entry for image id "${id}".`);
    }
    return null;
  }

  const resolvedAlt = alt ?? image.alt;

  // `alt` is passed explicitly rather than through a spread so the
  // jsx-a11y/alt-text rule can actually see it.
  const decorative = resolvedAlt === "" ? { "aria-hidden": true as const } : {};
  const src = imageUrl(image.id);

  if (fill) {
    return (
      <Image
        src={src}
        alt={resolvedAlt}
        className={className}
        priority={priority}
        fill
        sizes={sizes ?? "100vw"}
        style={{ objectFit: image.fit, ...style }}
        {...decorative}
      />
    );
  }

  return (
    <Image
      src={src}
      alt={resolvedAlt}
      className={className}
      priority={priority}
      width={width ?? image.width}
      height={height ?? image.height}
      sizes={sizes}
      style={style}
      {...decorative}
    />
  );
}
