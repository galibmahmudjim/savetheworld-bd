"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import "../styles/navtab.css";
import type { NavItem } from "@/lib/api";
import { useScrollState } from "@/lib/useScrollState";

/** `/Facts&Figs` etc. must be encoded before being handed to next/link. */
function sectionHref(href: string, index: number) {
  return `${href}?index=${index}`;
}

function NavEntry({
  item,
  isActive,
  isOpen,
  onToggle,
  onClose,
}: {
  item: NavItem;
  isActive: boolean;
  isOpen: boolean;
  onToggle: () => void;
  onClose: () => void;
}) {
  const hasChildren = item.sections.length > 0;
  const menuId = `nav-menu-${item.href.replace(/\W+/g, "-")}`;

  if (!hasChildren) {
    return (
      <div className={`nav-item${isActive ? " is-active" : ""}`}>
        <Link
          className="text-nowrap nav-link bg-transparent"
          href={item.href}
          aria-current={isActive ? "page" : undefined}
        >
          {item.label}
        </Link>
      </div>
    );
  }

  return (
    <div
      className={`nav-item dropdown${isOpen ? " show" : ""}${
        isActive ? " is-active" : ""
      }`}
      onMouseEnter={onToggle}
      onMouseLeave={onClose}
    >
      <Link
        /* No `dropdown-toggle`: it draws Bootstrap's own ::after caret, which
           sat next to the real caret button and showed two carets per item. */
        className="nav-link bg-transparent"
        href={item.href}
        aria-current={isActive ? "page" : undefined}
        onClick={onClose}
      >
        {item.label}
      </Link>

      {/*
        Hover opens the menu on a pointer device, but touch has no hover: a tap
        on the label just navigates, which made every submenu unreachable on a
        phone. This caret is the keyboard- and touch-accessible way in, and is
        the element that carries the expanded/popup semantics.
      */}
      <button
        type="button"
        className="nav-caret"
        aria-expanded={isOpen}
        aria-haspopup="true"
        aria-controls={menuId}
        aria-label={`${isOpen ? "Hide" : "Show"} ${item.label} links`}
        onClick={(event) => {
          event.preventDefault();
          isOpen ? onClose() : onToggle();
        }}
      />

      <div
        id={menuId}
        className={`dropdown-menu${isOpen ? " show" : ""}`}
      >
        {item.sections.map((section) => (
          <div key={section.index} className="dropdown-item">
            <Link
              className="nav_drop"
              href={sectionHref(item.href, section.index)}
              onClick={onClose}
            >
              {section.label}
            </Link>
          </div>
        ))}
      </div>
    </div>
  );
}

function NavTab({ items }: { items: readonly NavItem[] }) {
  const pathname = usePathname();
  const { atTop, hasScrolled } = useScrollState();
  const [openMenu, setOpenMenu] = useState<string | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [hasEntered, setHasEntered] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  // Matches the original 50ms delay before the slide-up entrance runs.
  useEffect(() => {
    const timer = window.setTimeout(() => setHasEntered(true), 50);
    return () => window.clearTimeout(timer);
  }, []);

  const isFirstMount = useRef(true);

  // Close an open dropdown on route change and on Escape.
  useEffect(() => {
    setOpenMenu(null);
    setMobileOpen(false);
    if (isFirstMount.current) {
      isFirstMount.current = false;
    } else {
      try {
        window.sessionStorage.setItem("stw:has-history", "1");
      } catch {
        // Ignore storage errors in restricted browsing modes.
      }
    }
  }, [pathname]);

  useEffect(() => {
    if (openMenu === null) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpenMenu(null);
        setMobileOpen(false);
      }
    };
    const onPointerDown = (event: PointerEvent) => {
      if (!containerRef.current?.contains(event.target as Node)) {
        setOpenMenu(null);
      }
    };

    document.addEventListener("keydown", onKeyDown);
    document.addEventListener("pointerdown", onPointerDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("pointerdown", onPointerDown);
    };
  }, [openMenu]);

  // The entrance animation sets `top`, and so do the scroll animations, so the
  // entrance classes stand down as soon as the user scrolls -- same handover the
  // old scroll handler performed by stripping the classes imperatively.
  const containerClasses = [
    "nav-container",
    hasEntered && "visible",
    hasEntered && "widthnav",
    hasEntered && !hasScrolled && "animationnav",
    hasScrolled && (atTop ? "moveoutnav" : "moveinnav"),
  ]
    .filter(Boolean)
    .join(" ");

  const listClasses = [
    "NavigationMenuList",
    hasScrolled && (atTop ? "widthgrow" : "widthshrink"),
  ]
    .filter(Boolean)
    .join(" ");

  const roundClasses = [
    "nav nav-pills",
    !atTop && "rounded-[10px]",
    mobileOpen && "mobile-open",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <div className={containerClasses} id="navcontainer" ref={containerRef}>
      <div
        className={`NavigationMenuRoot${hasEntered && !hasScrolled ? " animationroot" : ""}`}
        id="navbar"
      >
        <div className={listClasses} id="navbarlist">
          {/*
            Below the mobile breakpoint the seven-item bar cannot fit -- the
            narrowest rule in navtab.css used to be max-width:1080px, so a phone
            got a laptop layout. This button is the phone entry point; CSS hides
            it from the tablet breakpoint up.
          */}
          <button
            type="button"
            className={`nav-mobile-toggle${mobileOpen ? " is-open" : ""}`}
            aria-expanded={mobileOpen}
            aria-controls="navbarround"
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            onClick={() => setMobileOpen((open) => !open)}
          >
            <span className="nav-mobile-toggle__bar" />
            <span className="nav-mobile-toggle__bar" />
            <span className="nav-mobile-toggle__bar" />
          </button>

          <div id="navbarround" className={roundClasses}>
            {items.map((item) => {
              const isActive =
                pathname === item.href || pathname.startsWith(`${item.href}/`);

              return (
                <NavEntry
                  key={item.href}
                  item={item}
                  isActive={isActive}
                  isOpen={openMenu === item.href}
                  onToggle={() => setOpenMenu(item.href)}
                  onClose={() => setOpenMenu(null)}
                />
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

export default NavTab;
