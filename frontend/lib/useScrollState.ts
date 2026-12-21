"use client";

import { useEffect, useState } from "react";

export type ScrollState = {
  /** True while the document is scrolled to the very top. */
  atTop: boolean;
  /** True once the user has actually scrolled, so entrance animations can stand down. */
  hasScrolled: boolean;
};

/**
 * Tracks whether the page is scrolled to the top.
 *
 * The header and nav used to each register their own non-passive scroll
 * listener and then mutate classes via `document.getElementById(...)`, which
 * fought React's rendering and ran layout-reading work on every single scroll
 * event. This hook replaces both: one passive listener, coalesced into a single
 * `requestAnimationFrame` per frame, exposed as state the components render from.
 */
export function useScrollState(): ScrollState {
  const [state, setState] = useState<ScrollState>({
    atTop: true,
    hasScrolled: false,
  });

  useEffect(() => {
    let frame = 0;

    const read = () => {
      frame = 0;
      const atTop = window.scrollY === 0;
      // Only re-render when the boolean actually flips.
      setState((previous) =>
        previous.atTop === atTop && previous.hasScrolled
          ? previous
          : { atTop, hasScrolled: true },
      );
    };

    const onScroll = () => {
      if (frame === 0) {
        frame = window.requestAnimationFrame(read);
      }
    };

    // The page can be restored mid-scroll (refresh, back/forward), so seed from
    // the real position instead of assuming we start at the top.
    if (window.scrollY !== 0) {
      setState({ atTop: false, hasScrolled: true });
    }

    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (frame !== 0) {
        window.cancelAnimationFrame(frame);
      }
    };
  }, []);

  return state;
}
