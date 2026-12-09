import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, ArrowUpRight } from "lucide-react";
import BrowserFrame from "@/components/ui/BrowserFrame";
import Button from "@/components/ui/Button";
import GeoMark from "@/components/ui/GeoMark";
import JsonLd from "@/components/ui/JsonLd";
import HeroEntrance from "@/components/animations/HeroEntrance";
import MagneticButton from "@/components/animations/MagneticButton";
import ScrollReveal from "@/components/animations/ScrollReveal";
import { portfolio } from "@/data/portfolio";
import { getNextProject, getProject, getProjectHref, getProjects } from "@/lib/content";
import { buildProjectMetadata, projectJsonLd } from "@/lib/seo";
import { formatIndex, getHostname, hasText } from "@/lib/utils";

export const dynamicParams = false;

export function generateStaticParams() {
  return getProjects().map((project) => ({ slug: project.slug }));
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const project = getProject(slug);
  return project ? buildProjectMetadata(project) : {};
}

export default async function ProjectPage({ params }) {
  const { slug } = await params;
  const project = getProject(slug);
  if (!project) notFound();

  const labels = portfolio.projectPage;
  const projects = getProjects();
  const index = projects.findIndex((item) => item.slug === project.slug);
  const next = getNextProject(project.slug);
  const host = getHostname(project.liveUrl) || project.slug;

  return (
    <>
      <JsonLd data={projectJsonLd(project)} />
      <main id="main" tabIndex={-1} className="relative">
        <article>
          <header className="relative overflow-clip pt-[calc(var(--nav-h)+4.5rem)] pb-14 md:pb-20">
            <div className="depth-floor" aria-hidden="true">
              <div className="depth-floor-plane" />
            </div>
            <div
              className="pointer-events-none absolute top-24 -right-24 opacity-50 [&_.geo]:[--geo-scale:1.6] max-md:hidden"
              aria-hidden="true"
            >
              <GeoMark />
            </div>

            <HeroEntrance waitForIntro={false} className="container-x relative">
              <Link
                href="/"
                prefetch={true}
                className="group flex w-fit items-center gap-2 text-sm text-fg-2 transition-colors hover:text-fg"
                data-scroll-section="projects"
                data-hero="eyebrow"
                data-hero-reveal=""
              >
                <ArrowLeft aria-hidden="true" className="h-4 w-4 transition-transform group-hover:-translate-x-1" strokeWidth={1.75} />
                {labels.backLabel}
              </Link>

              <p className="eyebrow mt-12 flex" data-hero="copy" data-hero-reveal="">
                <span className="eyebrow-index" aria-hidden="true">
                  {formatIndex(index)}
                </span>
                <span className="eyebrow-rule" aria-hidden="true" />
                <span>{project.category}</span>
              </p>

              <h1 className="type-display mt-6 max-w-5xl">
                <span className="line-mask">
                  <span className="line-inner" data-hero="line" data-hero-reveal="">
                    {project.title}
                  </span>
                </span>
              </h1>

              <p className="type-lead mt-7 max-w-2xl" data-hero="copy" data-hero-reveal="">
                {project.description}
              </p>

              {hasText(project.liveUrl) || hasText(project.githubUrl) ? (
                <div className="mt-9 flex flex-wrap gap-3">
                  {hasText(project.liveUrl) ? (
                    <MagneticButton data-hero="cta" data-hero-reveal="">
                      <Button href={project.liveUrl} icon={<ArrowUpRight strokeWidth={1.75} />}>
                        {labels.liveLabel}
                      </Button>
                    </MagneticButton>
                  ) : null}
                  {hasText(project.githubUrl) ? (
                    <MagneticButton data-hero="cta" data-hero-reveal="">
                      <Button href={project.githubUrl} variant="ghost" icon={<ArrowUpRight strokeWidth={1.75} />}>
                        {labels.sourceLabel}
                      </Button>
                    </MagneticButton>
                  ) : null}
                </div>
              ) : null}

              <dl
                className="mt-14 grid grid-cols-2 gap-x-6 gap-y-8 border-t border-line pt-8 md:grid-cols-4"
                data-hero="meta"
                data-hero-reveal=""
              >
                <div>
                  <dt className="type-mono text-fg-3">{labels.roleLabel}</dt>
                  <dd className="mt-2 text-fg">{project.role}</dd>
                </div>
                {project.year ? (
                  <div>
                    <dt className="type-mono text-fg-3">{labels.yearLabel}</dt>
                    <dd className="mt-2 text-fg">{project.year}</dd>
                  </div>
                ) : null}
                <div>
                  <dt className="type-mono text-fg-3">{labels.categoryLabel}</dt>
                  <dd className="mt-2 text-fg">{project.category}</dd>
                </div>
                <div>
                  <dt className="type-mono text-fg-3">{labels.stackLabel}</dt>
                  <dd className="mt-2 text-fg">{project.technologies.join(", ")}</dd>
                </div>
              </dl>
            </HeroEntrance>
          </header>

          <div className="container-x">
            <ScrollReveal y={60}>
              <div className="perspective-[1600px]">
                <BrowserFrame url={host} className="origin-top">
                  <div className={project.video ? "relative" : "relative aspect-16/10"}>
                    {project.video ? (
                      <video
                        src={project.video}
                        autoPlay
                        loop
                        muted
                        playsInline
                        preload="metadata"
                        poster={project.image}
                        aria-label={`${project.title} project video`}
                        className="project-feature-video"
                      >
                        Your browser does not support video playback.
                      </video>
                    ) : (
                      <Image
                        src={project.image}
                        alt={project.imageAlt}
                        fill
                        preload
                        sizes="(min-width: 1440px) 82rem, 94vw"
                        className="object-cover"
                      />
                    )}
                  </div>
                </BrowserFrame>
              </div>
            </ScrollReveal>
          </div>

          <section className="section" aria-labelledby="overview-title">
            <div className="container-x grid gap-14 lg:grid-cols-12 lg:gap-10">
              <div className="lg:col-span-7">
                <h2 id="overview-title" className="type-mono text-accent-2">
                  {labels.overviewLabel}
                </h2>
                <ScrollReveal className="mt-6 space-y-6" stagger={0.1}>
                  {project.overview.map((paragraph, paragraphIndex) => (
                    <p
                      key={paragraphIndex}
                      className={
                        paragraphIndex === 0
                          ? "font-display text-[clamp(1.4rem,1.1rem+1vw,2rem)] leading-snug tracking-tight text-fg"
                          : "text-fg-2"
                      }
                    >
                      {paragraph}
                    </p>
                  ))}
                </ScrollReveal>
              </div>
              {project.features.length > 0 ? (
                <div className="lg:col-span-4 lg:col-start-9">
                  <h2 className="type-mono text-accent-2">{labels.featuresLabel}</h2>
                  <ScrollReveal as="ul" className="mt-6 border-t border-line" y={24} stagger={0.06}>
                    {project.features.map((feature, featureIndex) => (
                      <li key={feature} className="flex gap-4 border-b border-line py-4">
                        <span className="type-mono text-[0.65rem] text-fg-3" aria-hidden="true">
                          {formatIndex(featureIndex)}
                        </span>
                        <span className="text-fg">{feature}</span>
                      </li>
                    ))}
                  </ScrollReveal>
                </div>
              ) : null}
            </div>
          </section>

          {project.screenshots.length > 0 ? (
            <section className="pb-(--section-y)" aria-labelledby="screens-title">
              <div className="container-x">
                <h2 id="screens-title" className="type-mono text-accent-2">
                  {labels.screenshotsLabel}
                </h2>
              </div>
              <div className="project-preview-marquee mt-8" role="region" aria-label={labels.screenshotsLabel}>
                <div className="project-preview-track">
                  {[0, 1].map((copyIndex) => (
                    <div className="project-preview-group" key={copyIndex} aria-hidden={copyIndex === 1}>
                      {project.screenshots.map((shot) => (
                        <figure className="project-preview-item flex flex-col gap-4" key={`${copyIndex}-${shot.src}`}>
                          <BrowserFrame url={host}>
                            <div className="relative aspect-16/10">
                              <Image
                                src={shot.src}
                                alt={shot.alt}
                                fill
                                sizes="(min-width: 768px) 46vw, 82vw"
                                className="object-cover"
                              />
                            </div>
                          </BrowserFrame>
                          {shot.caption ? <figcaption className="text-sm text-fg-2">{shot.caption}</figcaption> : null}
                        </figure>
                      ))}
                    </div>
                  ))}
                </div>
              </div>
            </section>
          ) : null}

          {project.challenges.length > 0 ? (
            <section className="pb-(--section-y)" aria-labelledby="challenges-title">
              <div className="container-x">
                <h2 id="challenges-title" className="type-h2 max-w-3xl">
                  {labels.challengesLabel}
                </h2>
                <ScrollReveal as="ol" className="mt-12 grid gap-5" y={40} stagger={0.12}>
                  {project.challenges.map((item, challengeIndex) => (
                    <li key={item.challenge} className="surface spotlight grid gap-6 p-6 sm:p-8 md:grid-cols-12" data-spotlight>
                      <span className="type-mono text-accent-2 md:col-span-1" aria-hidden="true">
                        {formatIndex(challengeIndex)}
                      </span>
                      <div className="md:col-span-5">
                        <h3 className="type-mono text-fg-3">{labels.challengeLabel}</h3>
                        <p className="mt-3 font-display text-xl tracking-tight text-fg">{item.challenge}</p>
                      </div>
                      <div className="md:col-span-6">
                        <h3 className="type-mono text-fg-3">{labels.solutionLabel}</h3>
                        <p className="mt-3 text-fg-2">{item.solution}</p>
                      </div>
                    </li>
                  ))}
                </ScrollReveal>
              </div>
            </section>
          ) : null}

          {next ? (
            <nav className="border-t border-line" aria-label={labels.nextLabel}>
              <Link
                href={getProjectHref(next.slug)}
                prefetch={true}
                className="group container-x flex flex-col gap-4 py-[clamp(4rem,10vw,8rem)] md:flex-row md:items-end md:justify-between"
                data-cursor="view"
              >
                <span>
                  <span className="type-mono block text-fg-3">{labels.nextLabel}</span>
                  <span className="type-h2 mt-4 block transition-colors duration-500 group-hover:text-accent-3">{next.title}</span>
                </span>
                <span className="icon-btn h-16 w-16 transition-transform duration-700 group-hover:translate-x-2" aria-hidden="true">
                  <ArrowRight strokeWidth={1.5} />
                </span>
              </Link>
            </nav>
          ) : null}
        </article>
      </main>
    </>
  );
}
