"use client";

import type { ReactNode } from "react";
import { Suspense } from "react";
import { AppProgressBar as ProgressBar } from "next-nprogress-bar";
import { LanguageProvider } from "./LanguageProvider";
import { ImageCatalogProvider } from "./images/ImageCatalogProvider";
import type { ApiImage } from "@/lib/api";

/**
 * Client-side providers for the whole app.
 *
 * The navigation progress bar used to live in `app/loading.tsx` and
 * `app/Main/loading.tsx`, written as a component taking `children`. Next.js
 * renders `loading.tsx` as a Suspense fallback and passes it no props, so
 * `children` was always `undefined` and the bar only ever appeared *instead of*
 * a page rather than on top of it. It belongs in the layout.
 *
 * `images` is the catalog the root layout fetched from the API; it is handed to
 * the client boundary here so figures anywhere in the tree can resolve their
 * metadata without a request of their own.
 */
export default function Providers({
  images,
  children,
}: {
  images: readonly ApiImage[];
  children: ReactNode;
}) {
  return (
    <ImageCatalogProvider images={images}>
      <LanguageProvider>
        {children}
        <Suspense fallback={null}>
          <ProgressBar
            height="4px"
            color="#23336A"
            options={{ showSpinner: false, speed: 500 }}
            shallowRouting
          />
        </Suspense>
      </LanguageProvider>
    </ImageCatalogProvider>
  );
}
