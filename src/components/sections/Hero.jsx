import { ArrowDownRight, Download } from "lucide-react";
import AccentText from "@/components/ui/AccentText";
import Button from "@/components/ui/Button";
import GeoMark from "@/components/ui/GeoMark";
import SocialLinks from "@/components/ui/SocialLinks";
import HeroEntrance from "@/components/animations/HeroEntrance";
import MagneticButton from "@/components/animations/MagneticButton";
import { portfolio } from "@/data/portfolio";

/** Cinematic opening section. The WebGL orb renders into the anchor box. */
export default function Hero({ resumeAvailable }) {
  const { hero, availability, ui } = portfolio;
  const lines = hero.heading;

  return (
    <section id="home" className="hero" aria-labelledby="hero-title">
      <HeroEntrance className="container-x relative w-full">
        <div className="relative flex flex-col gap-8 lg:flex-row lg:items-center landscape:sm:flex-row landscape:sm:items-center">
          <div data-scene-anchor="hero" className="hero-anchor scene-anchor" aria-hidden="true">
            <div className="scene-fallback orb-fallback">
              <span className="orb-fallback-sphere" />
              <span className="orb-fallback-ring" />
              <span className="orb-fallback-ring" />
              <GeoMark />
            </div>
          </div>

          <div className="relative max-w-[52rem] lg:max-w-[min(64%,56rem)] landscape:sm:max-w-[62%]">
            <p className="eyebrow flex-wrap" data-hero="eyebrow" data-hero-reveal="">
              <span className="status-dot" data-available={String(availability.isAvailable)} aria-hidden="true" />
              <span>
                {hero.greeting} <strong className="font-medium text-fg">{hero.name}</strong>
              </span>
            </p>

            <h1 id="hero-title" className="type-display mt-6">
              {lines.map((line, index) => (
                <span key={index} className="line-mask">
                  <span className="line-inner" data-hero="line" data-hero-reveal="">
                    <AccentText text={line} />
                    {index < lines.length - 1 ? " " : null}
                  </span>
                </span>
              ))}
            </h1>

            <p className="type-lead mt-7 max-w-[34rem]" data-hero="copy" data-hero-reveal="">
              {hero.description}
            </p>

            <div className="mt-9 flex flex-wrap items-center gap-3">
              <MagneticButton data-hero="cta" data-hero-reveal="">
                <Button href={hero.primaryCTA.href} icon={<ArrowDownRight strokeWidth={1.75} />} iconMotion="down">
                  {hero.primaryCTA.label}
                </Button>
              </MagneticButton>
              {resumeAvailable ? (
                <MagneticButton data-hero="cta" data-hero-reveal="">
                  <Button
                    href={hero.secondaryCTA.href}
                    variant="ghost"
                    download
                    icon={<Download strokeWidth={1.75} />}
                    iconMotion="down"
                  >
                    {hero.secondaryCTA.label}
                  </Button>
                </MagneticButton>
              ) : null}
            </div>

            <div className="mt-10 flex flex-wrap items-center gap-x-10 gap-y-5" data-hero="meta" data-hero-reveal="">
              <dl className="flex flex-wrap gap-x-8 gap-y-3">
                {hero.details.map((detail) => (
                  <div key={detail.label} className="flex flex-col gap-1">
                    <dt className="type-mono text-[0.65rem] text-fg-3">{detail.label}</dt>
                    <dd className="text-sm text-fg">{detail.value}</dd>
                  </div>
                ))}
              </dl>
              <SocialLinks label={hero.socialLabel} />
            </div>
          </div>
        </div>

        <div
          className="pointer-events-none absolute -bottom-20 left-(--gutter) hidden items-center gap-5 md:flex"
          data-hero="scroll"
          data-hero-reveal=""
          aria-hidden="true"
        >
          <span className="scroll-cue">
            <span className="scroll-cue-track" />
            <span className="type-mono text-fg-3">{hero.scrollLabel}</span>
          </span>
          <span className="type-mono hidden text-fg-3 lg:inline">{ui.scrollHint}</span>
        </div>
      </HeroEntrance>
    </section>
  );
}
