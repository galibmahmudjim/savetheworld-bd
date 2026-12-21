"use client";

import { createContext, useContext, useMemo, type ReactNode } from "react";
import type { ApiImage } from "@/lib/api";

/**
 * Makes the image catalog available to client components.
 *
 * The root layout fetches `GET /api/v1/images` once per revalidation window
 * and passes the result in here, so every figure on the site reads its alt
 * text, intrinsic size, object-fit and credit from the API rather than from a
 * copy hand-written into the component.
 *
 * That indirection is what fixed a class of bug the old markup had: `Main21.png`
 * appeared on three slides and each one had written its own alt text, while
 * the Kids' Corner figures were rendered at a hardcoded 1200x600 that did not
 * match any of the artwork.
 *
 * One request serves the whole app, so an individual figure never waits on the
 * network to know how much space to reserve.
 */
const ImageCatalogContext = createContext<ReadonlyMap<string, ApiImage> | null>(
  null,
);

export function ImageCatalogProvider({
  images,
  children,
}: {
  images: readonly ApiImage[];
  children: ReactNode;
}) {
  const catalog = useMemo(
    () => new Map(images.map((image) => [image.id, image])),
    [images],
  );

  return (
    <ImageCatalogContext.Provider value={catalog}>
      {children}
    </ImageCatalogContext.Provider>
  );
}

export function useImageCatalog(): ReadonlyMap<string, ApiImage> {
  const catalog = useContext(ImageCatalogContext);
  if (catalog === null) {
    throw new Error(
      "useImageCatalog must be used inside <ImageCatalogProvider>.",
    );
  }
  return catalog;
}

/** Looks up one entry, or `null` when the id is not in the catalog. */
export function useCatalogImage(id: string): ApiImage | null {
  return useImageCatalog().get(id) ?? null;
}
