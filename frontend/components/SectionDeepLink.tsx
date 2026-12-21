"use client";

import { Suspense, useEffect } from "react";
import { useSearchParams } from "next/navigation";

type Props = {
  /** Element id prefix, e.g. "Home" for `#Home3idx`. */
  idPrefix: string;
  /** Called with the section number requested via `?index=N`. */
  onResolve: (section: number) => void;
};

function SectionDeepLinkInner({ idPrefix, onResolve }: Props) {
  const params = useSearchParams();

  useEffect(() => {
    const raw = params.get("index");
    if (raw === null) return;

    const requested = Number.parseInt(raw, 10);
    if (!Number.isInteger(requested) || requested <= 0) return;

    onResolve(requested);

    const frame = window.requestAnimationFrame(() => {
      const target = document.getElementById(`${idPrefix}${requested}idx`);
      if (!target) return;

      const prefersReducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)",
      ).matches;

      target.scrollIntoView({
        behavior: prefersReducedMotion ? "auto" : "smooth",
        block: "start",
      });
    });

    // Clear `?index=` without a router navigation, so the smooth scroll is not
    // interrupted and the open section survives.
    window.history.replaceState(null, "", window.location.pathname);

    return () => window.cancelAnimationFrame(frame);
  }, [params, idPrefix, onResolve]);

  return null;
}

/**
 * Applies `?index=N` deep links from the nav dropdowns.
 *
 * `useSearchParams()` makes everything above it in the tree opt out of static
 * prerendering, so the read is isolated in this leaf component rather than left
 * in the page. Wrapping a whole content page in a Suspense boundary instead
 * meant the prerendered HTML contained only the loading fallback, costing the
 * page its server-rendered text.
 */
export default function SectionDeepLink(props: Props) {
  return (
    <Suspense fallback={null}>
      <SectionDeepLinkInner {...props} />
    </Suspense>
  );
}
