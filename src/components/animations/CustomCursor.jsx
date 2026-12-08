"use client";

import { useEffect, useRef } from "react";
import { gsap } from "@/lib/animations";
import { motionConfig } from "@/config/motion";
import { useAnimation } from "@/components/providers/AnimationProvider";

const INTERACTIVE = "a, button, [role='button'], summary, label, select, input, textarea";
/** How quickly the ring catches the pointer (per second): ~95% of the way in about 0.1s. */
const RING_FOLLOW = 28;

/**
 * Desktop-only cursor: a dot plus a trailing ring with context states
 * (link, view, text). Never rendered for touch input, reduced motion or
 * forced-colours mode; form fields keep the system cursor.
 */
export default function CustomCursor({ defaultLabel }) {
  const { reducedMotion, pointerFine } = useAnimation();
  const enabled = motionConfig.cursor.enabled && pointerFine && !reducedMotion;
  const rootRef = useRef(null);
  const dotRef = useRef(null);
  const ringRef = useRef(null);
  const labelRef = useRef(null);

  useEffect(() => {
    if (!enabled) return undefined;
    if (window.matchMedia("(forced-colors: active)").matches) return undefined;
    const root = rootRef.current;
    const dot = dotRef.current;
    const ring = ringRef.current;
    const html = document.documentElement;

    /* Pointer target and the ring's trailing position (px). */
    const pos = { x: 0, y: 0, rx: 0, ry: 0, started: false };

    /* The ring trails the pointer with frame-rate independent damping, synced to the render loop. */
    const followRing = (_time, deltaMs) => {
      if (!pos.started) return;
      const dx = pos.x - pos.rx;
      const dy = pos.y - pos.ry;
      if (Math.abs(dx) < 0.05 && Math.abs(dy) < 0.05) {
        if (dx === 0 && dy === 0) return;
        pos.rx = pos.x;
        pos.ry = pos.y;
      } else {
        const t = 1 - Math.exp(-RING_FOLLOW * Math.min(deltaMs, 100) / 1000);
        pos.rx += dx * t;
        pos.ry += dy * t;
      }
      ring.style.transform = `translate3d(${pos.rx}px, ${pos.ry}px, 0)`;
    };
    gsap.ticker.add(followRing);

    const setState = (target) => {
      let state = "default";
      let label = defaultLabel;
      const element = target instanceof Element ? target : null;
      const custom = element?.closest("[data-cursor]");
      const interactive = element?.closest(INTERACTIVE);
      if (custom && (!interactive || custom.contains(interactive))) {
        state = custom.dataset.cursor;
        label = custom.dataset.cursorLabel || defaultLabel;
      }
      if (interactive) {
        if (interactive.matches("input, textarea, select")) state = "text";
        else if (state !== "view" || interactive.classList.contains("above-stretched")) state = "link";
      }
      if (state === "default" && html.dataset.sceneHover === "true") state = "link";
      if (root.dataset.state !== state) root.dataset.state = state;
      if (labelRef.current.textContent !== label) labelRef.current.textContent = label;
    };

    const onMove = (event) => {
      if (event.pointerType !== "mouse") return;
      pos.x = event.clientX;
      pos.y = event.clientY;
      /* The dot sits exactly on the pointer — no easing, no lag. */
      dot.style.transform = `translate3d(${pos.x}px, ${pos.y}px, 0)`;
      if (!pos.started) {
        /* First move: place the ring under the pointer instead of flying in from the corner. */
        pos.started = true;
        pos.rx = pos.x;
        pos.ry = pos.y;
        ring.style.transform = `translate3d(${pos.x}px, ${pos.y}px, 0)`;
      }
      root.dataset.visible = "true";
      setState(event.target);
    };
    const onLeave = () => {
      root.dataset.visible = "false";
    };
    const onDown = () => {
      root.dataset.pressed = "true";
    };
    const onUp = () => {
      root.dataset.pressed = "false";
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerdown", onDown, { passive: true });
    window.addEventListener("pointerup", onUp, { passive: true });
    html.addEventListener("pointerleave", onLeave);
    if (motionConfig.cursor.hideNative) html.classList.add("has-custom-cursor");

    return () => {
      gsap.ticker.remove(followRing);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", onUp);
      html.removeEventListener("pointerleave", onLeave);
      html.classList.remove("has-custom-cursor");
    };
  }, [enabled, defaultLabel]);

  if (!enabled) return null;

  return (
    <div ref={rootRef} className="cursor" data-state="default" data-visible="false" aria-hidden="true">
      <div ref={ringRef} className="cursor-ring">
        <div className="cursor-ring-shape">
          <span ref={labelRef} className="cursor-label">
            {defaultLabel}
          </span>
        </div>
      </div>
      <div ref={dotRef} className="cursor-dot" />
    </div>
  );
}
