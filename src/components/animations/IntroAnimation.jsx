"use client";

import { useEffect, useRef, useState } from "react";
import GeoMark from "@/components/ui/GeoMark";
import { gsap } from "@/lib/animations";
import { motionConfig } from "@/config/motion";
import {
  getExperienceState,
  sceneSignals,
  setExperienceState,
  setStep,
  subscribeExperience,
  useExperience,
} from "@/lib/experience-store";
import { useSmoothScroll } from "@/components/providers/SmoothScrollProvider";

const STEP_KEYS = ["interface", "fonts", "engine", "scene"];
const SKIP_KEYS = new Set(["Escape", " ", "ArrowDown", "PageDown", "End"]);
const PROGRESS_FILL_MS = 700;
const HERO_ENTRANCE_MS = 2400;

/**
 * Cinematic opening overlay. Progress reflects real milestones (hydration,
 * fonts, 3D engine download, first rendered frame) — never fake percentages.
 * It waits at least `minDuration` and at most `maxWait` seconds, can be
 * skipped at any time (button, wheel, touch, keys) and is never shown for
 * reduced motion, deep links or client-side navigation.
 */
export default function IntroAnimation({ content, brandName }) {
  const rootRef = useRef(null);
  const seedRef = useRef(null);
  const geoRef = useRef(null);
  const lineARef = useRef(null);
  const lineBRef = useRef(null);
  const copyRef = useRef(null);
  const footerRef = useRef(null);
  const skipRef = useRef(() => {});
  const [finished, setFinished] = useState(false);
  const steps = useExperience((state) => state.steps);
  const { stop, start } = useSmoothScroll();

  const completed = STEP_KEYS.filter((key) => steps[key] !== "pending").length;

  useEffect(() => {
    const html = document.documentElement;
    clearTimeout(window.__introFailsafe);

    if (!html.classList.contains("intro-active")) {
      sceneSignals.heroReveal = 1;
      setExperienceState({ introPhase: "done" });
      return undefined;
    }

    let cancelled = false;
    let ended = false;
    let timeline = null;
    let checkTimer = 0;
    let playTimer = 0;
    let resumeTimer = 0;

    stop();
    sceneSignals.heroReveal = 0;
    setExperienceState({ introPhase: "playing" });
    setStep("interface", "done");
    (document.fonts?.ready ?? Promise.resolve()).then(() => {
      if (!cancelled) setStep("fonts", "done");
    });

    const finishUp = () => {
      if (ended) return;
      ended = true;
      const hadFocus = rootRef.current?.contains(document.activeElement);
      html.classList.remove("intro-active");
      if ("scrollRestoration" in window.history && window.__introScrollRestoration) {
        window.history.scrollRestoration = window.__introScrollRestoration;
      }
      html.classList.remove("webgl-on");
      start();
      html.classList.add("intro-done");
      setExperienceState({ introPhase: "reveal" });
      setFinished(true);
      resumeTimer = window.setTimeout(() => {
        resumeTimer = 0;
        sceneSignals.paused = false;
        if (getExperienceState().webgl === "ready") html.classList.add("webgl-on");
        setExperienceState({ introPhase: "done" });
        gsap.to(sceneSignals, { heroReveal: 1, duration: 2.4, ease: "power3.out", overwrite: true });
      }, HERO_ENTRANCE_MS);
      if (hadFocus) document.getElementById("main")?.focus({ preventScroll: true });
    };

    const play = () => {
      if (timeline || ended) return;
      sceneSignals.paused = true;
      const bounds = seedRef.current.getBoundingClientRect();
      const seedSize = Math.max(1, Math.min(bounds.width, bounds.height));
      const revealScale = (Math.hypot(window.innerWidth, window.innerHeight) / seedSize) * 1.12;
      timeline = gsap.timeline({ onComplete: finishUp });
      timeline
        .to(lineARef.current, { yPercent: -100, opacity: 0, duration: 0.5, ease: "power3.in" })
        .fromTo(
          lineBRef.current,
          { yPercent: 100, opacity: 0 },
          { yPercent: 0, opacity: 1, duration: 0.7, ease: "expo.out" },
          "-=0.12",
        )
        .call(() => geoRef.current?.setAttribute("data-sweep", "true"), null, "<")
        .to(seedRef.current, { scale: 1.12, duration: 0.7, ease: "power2.inOut" }, "<")
        .to([copyRef.current, footerRef.current], { opacity: 0, duration: 0.45, ease: "power2.in" }, "+=0.3")
        .to(seedRef.current, { scale: revealScale, duration: 1.05, ease: "expo.in" }, "<")
        .to(rootRef.current, { opacity: 0, duration: 0.65, ease: "power2.out" });
    };

    const queuePlay = (skipPending = false) => {
      if (playTimer || timeline || ended) return;
      unsubscribe();
      clearTimeout(checkTimer);
      if (skipPending) {
        const current = getExperienceState().steps;
        STEP_KEYS.forEach((key) => {
          if (current[key] === "pending") setStep(key, "skipped");
        });
      }
      playTimer = window.setTimeout(() => {
        playTimer = 0;
        play();
      }, PROGRESS_FILL_MS);
    };

    const evaluate = () => {
      clearTimeout(checkTimer);
      const elapsed = performance.now() / 1000;
      const { minDuration, maxWait } = motionConfig.intro;
      const current = getExperienceState().steps;
      const ready = STEP_KEYS.every((key) => current[key] !== "pending");
      if (elapsed >= minDuration && ready) {
        queuePlay();
        return;
      }
      if (elapsed >= maxWait) {
        queuePlay(true);
        return;
      }
      const nextCheck = elapsed < minDuration ? minDuration : maxWait;
      checkTimer = window.setTimeout(evaluate, Math.max(40, (nextCheck - elapsed) * 1000));
    };

    const unsubscribe = subscribeExperience(evaluate);
    evaluate();

    const skip = () => {
      if (ended) return;
      unsubscribe();
      clearTimeout(checkTimer);
      clearTimeout(playTimer);
      playTimer = 0;
      timeline?.kill();
      timeline = null;
      sceneSignals.paused = true;
      gsap.to(rootRef.current, { opacity: 0, duration: 0.35, ease: "power2.out", onComplete: finishUp });
    };
    skipRef.current = skip;

    const onInput = (event) => {
      if (event.type === "keydown" && !SKIP_KEYS.has(event.key)) return;
      skip();
    };
    window.addEventListener("wheel", onInput, { passive: true });
    window.addEventListener("touchmove", onInput, { passive: true });
    window.addEventListener("keydown", onInput);

    return () => {
      cancelled = true;
      unsubscribe();
      clearTimeout(checkTimer);
      clearTimeout(playTimer);
      clearTimeout(resumeTimer);
      timeline?.kill();
      sceneSignals.paused = false;
      window.removeEventListener("wheel", onInput);
      window.removeEventListener("touchmove", onInput);
      window.removeEventListener("keydown", onInput);
    };
  }, [start, stop]);

  if (finished) return null;

  return (
    <div ref={rootRef} className="intro">
      <div className="intro-frame" aria-hidden="true">
        <span className="corner-marks" />
      </div>

      <div className="intro-stage">
        <div ref={seedRef} className="intro-seed" aria-hidden="true">
          <div className="intro-glow" />
          <div ref={geoRef}>
            <GeoMark assemble />
          </div>
        </div>

        <div ref={copyRef} className="intro-copy">
          <p className="intro-line" aria-live="polite">
            <span ref={lineARef}>{content.lines[0]}</span>
            <span ref={lineBRef} style={{ opacity: 0 }}>
              {content.lines[1]}
            </span>
          </p>
          <div
            className="intro-progress"
            role="progressbar"
            aria-label={content.lines[0]}
            aria-valuemin={0}
            aria-valuemax={STEP_KEYS.length}
            aria-valuenow={completed}
            style={{ "--progress": completed / STEP_KEYS.length }}
          >
            <span className="intro-progress-bar" />
          </div>
          <ul className="intro-steps" aria-hidden="true">
            {STEP_KEYS.map((key) => (
              <li key={key} className="intro-step" data-status={steps[key]}>
                {content.steps[key]}
                {steps[key] === "skipped" ? ` · ${content.skipped}` : ""}
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div ref={footerRef} className="intro-footer">
        <span className="type-mono hidden text-fg-3 sm:inline">{brandName}</span>
        <button type="button" className="intro-skip ml-auto" onClick={() => skipRef.current()}>
          {content.skip}
          <span aria-hidden="true">→</span>
        </button>
      </div>
    </div>
  );
}
