"use client";

import type { ReactNode } from "react";
import "@/styles/slides.css";
import { useRouter } from "next/navigation";
import { localePath } from "@/lib/i18n";
import { useLocale } from "@/components/i18n/LocaleProvider";
import { IoIosArrowForward } from "react-icons/io";
import SlideFigure, { type SlideImage } from "./SlideFigure";

type Props = {
  images?: readonly SlideImage[];
  /** Rendered in place of the image panel, e.g. a chart. */
  figure?: ReactNode;
  /** Optional heading shown above the copy. */
  title?: string;
  /** The slide's main sentence or paragraph. */
  lead?: ReactNode;
  /** Bullet list rendered under the lead. */
  bullets?: readonly ReactNode[];
  /** Anything else to place in the copy column. */
  children?: ReactNode;
  /** Where the inline chevron links to. Omit to hide it. */
  readMoreHref?: string;
  readMoreLabel?: string;
  imageInterval?: number;
  priority?: boolean;
  /** Size the figure from the artwork rather than a fixed box. */
  naturalFigure?: boolean;
};

/**
 * One slide: figure on the left, copy on the right.
 *
 * Previously each slide hand-rolled this shell -- the same five nested
 * wrapper divs, plus dead `clickedGraph`/`leftGrow`/`fact` state, an empty
 * `useEffect`, and a `resetState` helper nothing called.
 */
export default function Slide({
  images = [],
  figure,
  title,
  lead,
  bullets,
  children,
  readMoreHref,
  readMoreLabel,
  imageInterval,
  priority,
  naturalFigure,
}: Props) {
  const router = useRouter();
  const { locale, t } = useLocale();

  const readMore = readMoreHref ? (
    <button
      type="button"
      className="slide__more"
      onClick={() => router.push(localePath(locale, readMoreHref))}
    >
      {readMoreLabel ?? t.common.readMore}
      <IoIosArrowForward aria-hidden="true" />
    </button>
  ) : null;

  // The Kids' Corner slides are artwork only -- they carry no copy column.
  const hasCopy = Boolean(title || lead || bullets?.length || children);

  const panel = figure ?? (
    <SlideFigure
      images={images}
      interval={imageInterval}
      priority={priority}
      natural={naturalFigure}
    />
  );

  if (!hasCopy) {
    return (
      <section className="slide">
        <div className="slide__card slide__card--figure-only">{panel}</div>
      </section>
    );
  }

  return (
    <section className="slide">
      <div className="slide__card">
        {panel}

        <div className="slide__copy">
          {title ? <h2 className="slide__title">{title}</h2> : null}

          {lead ? <div className="slide__lead">{lead}</div> : null}

          {bullets?.length ? (
            <ul className="slide__list">
              {bullets.map((bullet, index) => (
                <li key={index}>{bullet}</li>
              ))}
            </ul>
          ) : null}

          {children}

          {readMore}
        </div>
      </div>
    </section>
  );
}
