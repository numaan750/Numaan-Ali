import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import BrowserFrame from "@/components/ui/BrowserFrame";
import { getProjectHref } from "@/lib/content";
import { formatIndex, getHostname, hasText } from "@/lib/utils";

/**
 * Project panel: number, category, title (stretched link to the case study),
 * stack, external links, and a tilted browser-frame preview.
 */
export default function ProjectCard({ project, index, total, labels }) {
  const href = getProjectHref(project.slug);
  const host = getHostname(project.liveUrl) || project.slug;
  const titleId = `project-${project.slug}-title`;

  return (
    <article className="project-card" style={{ "--stack-i": index }} data-project-card aria-labelledby={titleId}>
      <div
        className="project-card-inner surface spotlight overflow-hidden rounded-[var(--radius-xl)]"
        data-spotlight
        data-cursor="view"
        data-cursor-label={labels.cursor}
      >
        <span className="project-number pointer-events-none absolute -right-2 -bottom-4 hidden lg:block" aria-hidden="true">
          {formatIndex(index)}
        </span>

        <div className="relative grid gap-8 p-4 sm:p-7 lg:min-h-[min(66svh,40rem)] lg:grid-cols-12 lg:gap-10 lg:p-10 xl:p-12">
          <div className="order-2 flex flex-col lg:order-1 lg:col-span-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <span className="type-mono text-fg-3">
                {formatIndex(index)} / {formatIndex(total - 1)}
              </span>
              <span className="tag">{project.category}</span>
            </div>

            <h3
              id={titleId}
              className="mt-6 font-display text-[clamp(1.9rem,1.2rem+2.6vw,3.6rem)] leading-[0.98] font-semibold tracking-[-0.035em] uppercase lg:mt-auto"
            >
              <Link href={href} prefetch={true} className="stretched-link">
                {project.title}
              </Link>
            </h3>
            <p className="mt-4 max-w-md text-fg-2">{project.description}</p>

            <ul className="project-tags mt-6 flex flex-wrap gap-2" aria-label={labels.stack}>
              {project.technologies.map((technology, techIndex) => (
                <li key={technology} className="tag" style={{ "--t": techIndex }}>
                  {technology}
                </li>
              ))}
            </ul>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <span className="btn btn-primary btn-compact" aria-hidden="true">
                <span className="btn-label">{labels.view}</span>
                <span className="btn-icon">
                  <ArrowUpRight strokeWidth={1.75} />
                </span>
              </span>
              {hasText(project.liveUrl) ? (
                <a
                  href={project.liveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="above-stretched btn btn-ghost btn-compact"
                >
                  <span className="btn-label">{labels.live}</span>
                  <span className="btn-icon" aria-hidden="true">
                    <ArrowUpRight strokeWidth={1.75} />
                  </span>
                  <span className="sr-only">
                    {" "}
                    {project.title} {labels.newTab}
                  </span>
                </a>
              ) : null}
              {hasText(project.githubUrl) ? (
                <a
                  href={project.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="above-stretched btn btn-ghost btn-compact"
                >
                  <span className="btn-label">{labels.source}</span>
                  <span className="btn-icon" aria-hidden="true">
                    <ArrowUpRight strokeWidth={1.75} />
                  </span>
                  <span className="sr-only">
                    {" "}
                    {project.title} {labels.newTab}
                  </span>
                </a>
              ) : null}
            </div>
          </div>

          <div className="project-media order-1 lg:order-2 lg:col-span-7 lg:self-center">
            <div className="project-media-tilt">
              <BrowserFrame url={host}>
                <div className="relative aspect-16/10 overflow-hidden bg-bg-2">
                  <Image
                    src={project.image}
                    alt={project.imageAlt}
                    fill
                    sizes="(min-width: 1280px) 46rem, (min-width: 1024px) 54vw, 92vw"
                    className="project-image object-cover"
                  />
                </div>
                <div className="project-cta-overlay" aria-hidden="true">
                  <span className="btn btn-primary btn-compact">
                    <span className="btn-label">{labels.view}</span>
                    <span className="btn-icon">
                      <ArrowUpRight strokeWidth={1.75} />
                    </span>
                  </span>
                </div>
              </BrowserFrame>
            </div>
          </div>
        </div>
      </div>
    </article>
  );
}
