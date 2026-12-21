"use client";

import type { ReactNode } from "react";
import { FiMinus, FiPlus } from "react-icons/fi";

type Props = {
  /** Scroll target id, e.g. "Home3idx" — used by the nav's `?index=` links. */
  id: string;
  /** This section's number within the page. */
  index: number;
  label: ReactNode;
  openSection: number;
  onToggle: (section: number) => void;
  /** Extra classes for the wrapper, e.g. the Bangla pages' `kalpurush`. */
  className?: string;
  /**
   * Omit when the section has no body yet. It then renders as a plain heading
   * rather than a control that opens an empty panel.
   */
  children?: ReactNode;
};

/**
 * One expandable section on the content pages.
 *
 * The headings were `<div onClick={...}>`: not focusable, not operable from a
 * keyboard, and carrying no state for assistive tech. They are real disclosure
 * buttons now, wired to the panel they control.
 *
 * The panel also stays mounted and collapses via `grid-template-rows: 0fr→1fr`,
 * which animates to the content's natural height. Previously the body was
 * swapped in with a ternary, so it appeared and vanished instantly.
 */
export default function AccordionSection({
  id,
  index,
  label,
  openSection,
  onToggle,
  className,
  children,
}: Props) {
  const isOpen = openSection === index;
  const panelId = `${id}-panel`;
  const extra = className ? ` ${className}` : "";

  // Three FAQ entries have their body commented out in the source, so there is
  // nothing to disclose. Showing a control that opens an empty panel would be
  // worse than showing the heading plainly.
  if (!children) {
    return (
      <div id={id} className={`options options--static${extra}`}>
        <h3 className="h4Sub h4Sub--static">
          <span className="h4Sub__label">{label}</span>
        </h3>
      </div>
    );
  }

  return (
    <div id={id} className={`options${isOpen ? " is-open" : ""}${extra}`}>
      <button
        type="button"
        className="h4Sub"
        aria-expanded={isOpen}
        aria-controls={panelId}
        onClick={() => onToggle(isOpen ? 0 : index)}
      >
        <span className="h4Sub__label">{label}</span>
        <span className="h4Sub__icon" aria-hidden="true">
          {isOpen ? <FiMinus /> : <FiPlus />}
        </span>
      </button>

      <div
        id={panelId}
        className="options__panel"
        role="region"
        aria-labelledby={id}
      >
        <div className="options__panelInner">{children}</div>
      </div>
    </div>
  );
}
