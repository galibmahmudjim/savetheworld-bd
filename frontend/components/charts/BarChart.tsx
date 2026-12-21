"use client";

import { useEffect, useRef, useState } from "react";
import "./bar-chart.css";

export type BarDatum = {
  label: string;
  value: number;
};

type Props = {
  /** Names the measure, e.g. "Share of global production". */
  title: string;
  data: readonly BarDatum[];
  /** Appended to every value label, e.g. "%". */
  unit?: string;
  /** Shown under the chart — the measure definition or a source. */
  note?: string;
};

function formatAnimatedValue(target: number, progress: number): string {
  const current = target * progress;
  const decimals = Number.isInteger(target)
    ? 0
    : (String(target).split(".")[1]?.length ?? 1);
  return decimals > 0 ? current.toFixed(decimals) : String(Math.round(current));
}

/**
 * Horizontal bar chart for a single measure across named categories.
 *
 * Replaces screenshots of default-styled charts. Those were raster images:
 * unreadable to assistive tech, unselectable, fixed in size, locked to a stock
 * palette, and blurry on a high-density screen.
 *
 * Built as a real `<table>` so the figures are the markup rather than a
 * decoration of it — a screen reader gets the values as a data table, and the
 * bars are CSS laid over the same elements, so no second "table view" has to be
 * kept in sync.
 *
 * One measure means one hue; colour here encodes nothing, so varying it per bar
 * would imply a distinction that does not exist. The fill is validated against
 * the chart surface for lightness, chroma and contrast.
 */
export default function BarChart({ title, data, unit = "", note }: Props) {
  const max = Math.max(...data.map((d) => d.value));
  const figureRef = useRef<HTMLElement>(null);
  const [progress, setProgress] = useState(0);
  const [active, setActive] = useState(false);

  useEffect(() => {
    const el = figureRef.current;
    if (!el) return;

    const slideSlot = el.closest(".slide-slot");
    let frame1 = 0;
    let frame2 = 0;

    const triggerAnimation = () => {
      window.cancelAnimationFrame(frame1);
      window.cancelAnimationFrame(frame2);
      setActive(false);
      setProgress(0);
      frame1 = window.requestAnimationFrame(() => {
        frame2 = window.requestAnimationFrame(() => {
          setActive(true);
        });
      });
    };

    const resetAnimation = () => {
      window.cancelAnimationFrame(frame1);
      window.cancelAnimationFrame(frame2);
      setActive(false);
      setProgress(0);
    };

    if (slideSlot) {
      if (slideSlot.classList.contains("is-active")) {
        triggerAnimation();
      }
      const observer = new MutationObserver(() => {
        if (slideSlot.classList.contains("is-active")) {
          triggerAnimation();
        } else {
          resetAnimation();
        }
      });
      observer.observe(slideSlot, {
        attributes: true,
        attributeFilter: ["class"],
      });
      return () => {
        window.cancelAnimationFrame(frame1);
        window.cancelAnimationFrame(frame2);
        observer.disconnect();
      };
    }

    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          triggerAnimation();
          io.disconnect();
        }
      },
      { threshold: 0.1 },
    );
    io.observe(el);
    return () => {
      window.cancelAnimationFrame(frame1);
      window.cancelAnimationFrame(frame2);
      io.disconnect();
    };
  }, []);

  useEffect(() => {
    if (!active) return;

    let rafId = 0;
    const duration = 900;
    const start = performance.now();

    const tick = (now: number) => {
      const elapsed = now - start;
      const t = Math.min(1, elapsed / duration);
      // Cubic ease-out
      const eased = 1 - Math.pow(1 - t, 3);
      setProgress(eased);
      if (t < 1) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [active]);

  return (
    <figure ref={figureRef} className={`chart${active ? " is-animated" : ""}`}>
      <figcaption className="chart__title">{title}</figcaption>

      <table className="chart__table">
        <caption className="chart__srOnly">
          {title}
          {unit ? ` (${unit})` : ""}
        </caption>
        <tbody>
          {data.map((d, index) => (
            <tr key={d.label} className="chart__row">
              <th scope="row" className="chart__label">
                {d.label}
              </th>
              <td className="chart__cell">
                <div className="chart__track">
                  <div
                    className="chart__bar"
                    style={{
                      width: `${(d.value / max) * 100}%`,
                      transitionDelay: `${index * 80}ms`,
                    }}
                  />
                </div>
                <span className="chart__value">
                  {formatAnimatedValue(d.value, progress)}
                  {unit}
                </span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {note ? <p className="chart__note">{note}</p> : null}
    </figure>
  );
}
