"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUpRight } from "lucide-react";
import GeoMark from "@/components/ui/GeoMark";
import MagneticButton from "@/components/animations/MagneticButton";
import MobileMenu from "@/components/layout/MobileMenu";
import { toSiteHref } from "@/lib/utils";

const MENU_ID = "mobile-menu";

/**
 * Floating glass navigation: compacts on scroll, tracks the section in view
 * with a sliding indicator, and opens a custom full-screen menu below lg.
 */
export default function Navbar({ brand, links, cta, availability, labels, socials, email }) {
  const pathname = usePathname();
  const isHome = pathname === "/";
  const shellRef = useRef(null);
  const listRef = useRef(null);
  const indicatorRef = useRef(null);
  const toggleRef = useRef(null);
  const [observed, setObserved] = useState("home");
  const [menuOpen, setMenuOpen] = useState(false);

  const current = isHome ? observed : pathname.startsWith("/projects") ? "projects" : null;
  const items = links.map((link) => ({
    label: link.label,
    id: link.href.startsWith("#") ? link.href.slice(1) : link.href,
    href: toSiteHref(link.href),
  }));

  /* Compact on scroll */
  useEffect(() => {
    const shell = shellRef.current;
    const update = () => {
      shell.dataset.compact = window.scrollY > 40 ? "true" : "false";
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, []);

  /* Active section: the one crossing the middle of the viewport */
  useEffect(() => {
    if (!isHome) return undefined;
    const sections = items.map((item) => document.getElementById(item.id)).filter(Boolean);
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) setObserved(entry.target.id);
        });
      },
      { rootMargin: "-45% 0px -50% 0px" },
    );
    sections.forEach((section) => observer.observe(section));
    return () => observer.disconnect();
    // `items` derives from `links`, which never changes at runtime.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isHome, links]);

  /* Sliding indicator under the active link */
  useEffect(() => {
    const indicator = indicatorRef.current;
    const list = listRef.current;
    if (!indicator || !list) return undefined;
    const place = () => {
      const link = current ? list.querySelector(`[data-nav-id="${current}"]`) : null;
      if (!link || link.offsetWidth === 0) {
        indicator.style.opacity = "0";
        return;
      }
      indicator.style.opacity = "1";
      indicator.style.width = `${link.offsetWidth}px`;
      indicator.style.transform = `translateX(${link.offsetLeft}px)`;
    };
    place();
    document.fonts?.ready.then(place);
    window.addEventListener("resize", place);
    return () => window.removeEventListener("resize", place);
  }, [current]);

  return (
    <>
      <header ref={shellRef} className="nav-shell" data-compact="false">
        <nav className="nav-bar" aria-label={labels.primaryNavLabel} data-nav-bar>
          <Link href="/" prefetch={true} className="nav-brand" data-scroll-section="home">
            <GeoMark />
            <span className="truncate font-display text-[0.95rem] font-medium tracking-tight">{brand.name}</span>
          </Link>

          <div ref={listRef} className="nav-links hidden lg:flex">
            <span ref={indicatorRef} className="nav-indicator" aria-hidden="true" style={{ opacity: 0 }} />
            <ul className="flex items-center">
              {items.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="nav-link"
                    data-nav-id={item.id}
                    data-scroll-section={item.id}
                    aria-current={current === item.id ? "true" : undefined}
                  >
                    <span className="nav-link-roll">
                      <span>{item.label}</span>
                      <span className="nav-link-clone" aria-hidden="true">
                        {item.label}
                      </span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="flex items-center gap-3">
            <span className="hidden items-center gap-2.5 text-[0.8rem] text-fg-2 xl:inline-flex">
              <span className="status-dot" data-available={String(availability.isAvailable)} aria-hidden="true" />
              {availability.isAvailable ? availability.label : availability.unavailableLabel}
            </span>
            <div className="hidden sm:block">
              <MagneticButton>
                <Link
                  href={toSiteHref(cta.href)}
                  className="btn btn-primary btn-compact"
                  data-scroll-section={cta.href.startsWith("#") ? cta.href.slice(1) : undefined}
                >
                  <span className="btn-label" data-magnetic-label>
                    {cta.label}
                  </span>
                  <span className="btn-icon" aria-hidden="true">
                    <ArrowUpRight strokeWidth={1.75} />
                  </span>
                </Link>
              </MagneticButton>
            </div>
            <button
              ref={toggleRef}
              type="button"
              className="menu-toggle lg:hidden"
              aria-expanded={menuOpen}
              aria-controls={MENU_ID}
              aria-label={menuOpen ? labels.closeMenu : labels.openMenu}
              onClick={() => setMenuOpen((open) => !open)}
            >
              <span aria-hidden="true">{labels.menuTitle}</span>
              <span className="menu-toggle-icon" aria-hidden="true">
                <span />
                <span />
              </span>
            </button>
          </div>
        </nav>
      </header>

      <MobileMenu
        id={MENU_ID}
        open={menuOpen}
        onClose={() => setMenuOpen(false)}
        items={items}
        currentId={current}
        cta={{
          label: cta.label,
          href: toSiteHref(cta.href),
          sectionId: cta.href.startsWith("#") ? cta.href.slice(1) : null,
        }}
        availability={availability}
        socials={socials}
        email={email}
        labels={labels}
        toggleRef={toggleRef}
      />
    </>
  );
}
