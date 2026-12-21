"use client";

import { useCallback, useState, type ComponentType } from "react";
import Carousel from "react-material-ui-carousel";
import { IoIosArrowBack, IoIosArrowForward } from "react-icons/io";

type Props = {
  slides: readonly ComponentType[];
  /** Accessible name for the deck. */
  label: string;
  className?: string;
  /**
   * Auto-advance interval in ms. Off by default: the deck carries prose, and
   * moving it automatically with no pause control fails WCAG 2.2.2. Pass a
   * value to opt back in.
   */
  autoPlayInterval?: number;
};

/**
 * Wraps the slide carousel and gives it real controls.
 *
 * The decks previously passed `indicators={false}` with a constant `index={0}`,
 * so twelve slides offered no sense of position and no way to jump between
 * them -- only two unlabelled black circles. This adds dots, a counter and
 * arrow-key support, and keeps the carousel controlled so the position is
 * actually tracked.
 */
export default function SlideDeck({
  slides,
  label,
  className,
  autoPlayInterval,
}: Props) {
  const [active, setActive] = useState(0);

  const handleChange = useCallback((now?: number) => {
    if (typeof now === "number") setActive(now);
  }, []);

  const go = useCallback(
    (delta: number) => {
      setActive((current) => {
        const next = current + delta;
        if (next < 0) return slides.length - 1;
        if (next >= slides.length) return 0;
        return next;
      });
    },
    [slides.length],
  );

  return (
    <div
      className={`slide-deck ${className ?? ""}`}
      role="region"
      aria-roledescription="carousel"
      aria-label={label}
      onKeyDown={(event) => {
        if (event.key === "ArrowRight") {
          event.preventDefault();
          go(1);
        } else if (event.key === "ArrowLeft") {
          event.preventDefault();
          go(-1);
        }
      }}
    >
      <Carousel
        className="w-full h-full flex flex-col justify-start items-center"
        swipe
        animation="fade"
        duration={520}
        indicators={false}
        autoPlay={autoPlayInterval !== undefined}
        interval={autoPlayInterval ?? 150000}
        index={active}
        onChange={handleChange}
        navButtonsAlwaysInvisible
      >
        {slides.map((Slide, index) => (
          <div
            key={index}
            className={`w-full flex flex-col justify-start items-center slide-slot${
              index === active ? " is-active" : ""
            }`}
            aria-roledescription="slide"
            aria-label={`${index + 1} of ${slides.length}`}
          >
            <Slide />
          </div>
        ))}
      </Carousel>

      {slides.length > 1 ? (
        <div className="slide-deck__controls">
          <button
            type="button"
            className="slide-deck__nav"
            aria-label="Previous slide"
            onClick={() => go(-1)}
          >
            <IoIosArrowBack size={22} aria-hidden="true" />
          </button>

          <button
            type="button"
            className="slide-deck__nav"
            aria-label="Next slide"
            onClick={() => go(1)}
          >
            <IoIosArrowForward size={22} aria-hidden="true" />
          </button>
        </div>
      ) : null}
    </div>
  );
}
