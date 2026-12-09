"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import GeoMark from "@/components/ui/GeoMark";
import { gsap } from "@/lib/animations";
import { formatIndex } from "@/lib/utils";
import { sceneSignals, setExperienceState } from "@/lib/experience-store";
import { useAnimation } from "@/components/providers/AnimationProvider";
import { useSmoothScroll } from "@/components/providers/SmoothScrollProvider";

function originOf(element) {
  if (!element) return { x: window.innerWidth - 48, y: 40 };
  const rect = element.getBoundingClientRect();
  return { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };
}

/**
 * Full-screen mobile navigation: circular reveal from the toggle, staggered
 * links, decorative 3D layer, focus trap, Escape to close, background made
 * inert and scroll locked while open.
 */
export default function MobileMenu({
  id,
  open,
  onClose,
  items,
  currentId,
  cta,
  availability,
  socials,
  email,
  labels,
  toggleRef,
}) {
  const menuRef = useRef(null);
  const wasOpenRef = useRef(false);
  const { reducedMotion } = useAnimation();
  const { stop, start } = useSmoothScroll();

  useEffect(() => {
    const menu = menuRef.current;
    if (!menu) return undefined;
    const html = document.documentElement;
    const background = [document.getElementById("main"), document.querySelector(".site-footer")].filter(Boolean);
    let timeline = null;

    if (open) {
      wasOpenRef.current = true;
      menu.hidden = false;
      stop();
      html.style.overflow = "hidden";
      sceneSignals.paused = true;
      background.forEach((element) => element.setAttribute("inert", ""));
      setExperienceState({ menuOpen: true });

      const { x, y } = originOf(toggleRef.current);
      const radius = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y));
      if (reducedMotion) {
        gsap.set(menu, { clipPath: "none" });
      } else {
        timeline = gsap.timeline();
        timeline
          .fromTo(
            menu,
            { clipPath: `circle(0px at ${x}px ${y}px)` },
            { clipPath: `circle(${radius}px at ${x}px ${y}px)`, duration: 0.9, ease: "expo.inOut" },
          )
          .fromTo(
            menu.querySelector("[data-menu-decor]"),
            { opacity: 0, y: 60, rotateX: 18 },
            { opacity: 1, y: 0, rotateX: 0, duration: 1.4, ease: "expo.out" },
            0.15,
          )
          .fromTo(
            menu.querySelectorAll("[data-menu-line]"),
            { yPercent: 115 },
            { yPercent: 0, duration: 1, stagger: 0.06, ease: "expo.out" },
            0.32,
          )
          .fromTo(
            menu.querySelectorAll("[data-menu-fade]"),
            { opacity: 0, y: 16 },
            { opacity: 1, y: 0, duration: 0.8, stagger: 0.06, ease: "power3.out" },
            0.6,
          );
      }
      const frame = requestAnimationFrame(() => menu.querySelector("a[href]")?.focus({ preventScroll: true }));
      return () => {
        cancelAnimationFrame(frame);
        timeline?.kill();
      };
    }

    if (wasOpenRef.current) {
      wasOpenRef.current = false;
      start();
      html.style.overflow = "";
      sceneSignals.paused = false;
      background.forEach((element) => element.removeAttribute("inert"));
      setExperienceState({ menuOpen: false });
      const hide = () => {
        menu.hidden = true;
      };
      if (reducedMotion) {
        hide();
      } else {
        const { x, y } = originOf(toggleRef.current);
        timeline = gsap.timeline({ onComplete: hide });
        timeline.to(menu, { clipPath: `circle(0px at ${x}px ${y}px)`, duration: 0.7, ease: "expo.inOut" });
      }
      toggleRef.current?.focus({ preventScroll: true });
    }
    return () => timeline?.kill();
  }, [open, reducedMotion, start, stop, toggleRef]);

  /* Escape closes; Tab cycles between the toggle and the menu's controls. */
  useEffect(() => {
    if (!open) return undefined;
    const onKeyDown = (event) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
        return;
      }
      if (event.key !== "Tab") return;
      const focusable = [toggleRef.current, ...menuRef.current.querySelectorAll("a[href], button:not([disabled])")].filter(
        Boolean,
      );
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [open, onClose, toggleRef]);

  /* Close if the viewport grows past the mobile breakpoint. */
  useEffect(() => {
    if (!open) return undefined;
    const query = window.matchMedia("(min-width: 64rem)");
    const onChange = (event) => {
      if (event.matches) onClose();
    };
    query.addEventListener("change", onChange);
    return () => query.removeEventListener("change", onChange);
  }, [open, onClose]);

  return (
    <div
      ref={menuRef}
      id={id}
      className="mobile-menu lg:hidden"
      role="dialog"
      aria-modal="true"
      aria-label={labels.menuTitle}
      hidden
      data-lenis-prevent
    >
      <div className="mobile-menu-decor" data-menu-decor aria-hidden="true">
        <div className="mobile-menu-grid" />
        <div className="mobile-menu-geo">
          <GeoMark />
        </div>
      </div>

      <nav aria-label={labels.primaryNavLabel} className="relative flex-1">
        <ul className="flex flex-col">
          {items.map((item, index) => (
            <li key={item.href} className="border-b border-line last:border-b-0">
              <Link
                href={item.href}
                className="mobile-link"
                data-scroll-section={item.id}
                aria-current={currentId === item.id ? "true" : undefined}
                onClick={onClose}
              >
                <span className="line-mask w-full">
                  <span className="flex items-baseline gap-4" data-menu-line>
                    <span className="mobile-link-index" aria-hidden="true">
                      {formatIndex(index)}
                    </span>
                    <span className="mobile-link-label">{item.label}</span>
                  </span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      <div className="relative mt-10 flex flex-col gap-6">
        <div data-menu-fade>
          <Link
            href={cta.href}
            className="btn btn-primary w-full justify-between"
            data-scroll-section={cta.sectionId || undefined}
            onClick={onClose}
          >
            <span className="btn-label">{cta.label}</span>
            <span className="btn-icon" aria-hidden="true">
              <ArrowUpRight strokeWidth={1.75} />
            </span>
          </Link>
        </div>
        <div data-menu-fade className="flex flex-wrap items-center justify-between gap-4 text-sm text-fg-2">
          <span className="inline-flex items-center gap-2.5">
            <span className="status-dot" data-available={String(availability.isAvailable)} aria-hidden="true" />
            {availability.isAvailable ? availability.label : availability.unavailableLabel}
          </span>
          {email ? (
            <a href={`mailto:${email}`} className="link-underline text-fg">
              {email}
            </a>
          ) : null}
        </div>
        {socials.length > 0 ? (
          <ul data-menu-fade className="flex flex-wrap gap-x-6 gap-y-2 text-sm">
            {socials.map((social) => (
              <li key={social.name}>
                <a
                  href={social.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-fg-2 hover:text-fg"
                >
                  {social.name}
                  <ArrowUpRight aria-hidden="true" className="h-3.5 w-3.5" strokeWidth={1.75} />
                  <span className="sr-only"> {labels.opensInNewTab}</span>
                </a>
              </li>
            ))}
          </ul>
        ) : null}
      </div>
    </div>
  );
}
