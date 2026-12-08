import SectionHeading from "@/components/ui/SectionHeading";
import ScrollReveal from "@/components/animations/ScrollReveal";
import TimelineMotion from "@/components/sections/TimelineMotion";
import { portfolio } from "@/data/portfolio";

/** Career timeline with an education subsection, all from the data file. */
export default function Experience() {
  const { experienceSection, experience, education } = portfolio;

  return (
    <section id="experience" className="section overflow-clip" aria-labelledby="experience-title">
      <div className="depth-floor" aria-hidden="true">
        <div className="depth-floor-plane" />
      </div>

      <div className="container-x relative grid gap-14 lg:grid-cols-12 lg:gap-10">
        <div className="lg:col-span-4">
          <div className="lg:sticky lg:top-[calc(var(--nav-h)+3rem)]">
            <SectionHeading
              index="05"
              eyebrow={experienceSection.eyebrow}
              heading={experienceSection.heading}
              description={experienceSection.description}
              headingId="experience-title"
            />
          </div>
        </div>

        <div className="lg:col-span-8">
          {experience.length > 0 ? (
            <TimelineMotion className="timeline">
              <span className="timeline-rail" aria-hidden="true" />
              <span className="timeline-progress" aria-hidden="true" />
              <ol className="flex flex-col gap-6">
                {experience.map((item) => (
                  <li key={item.id} className="timeline-item" data-timeline-item>
                    <span className="timeline-node" aria-hidden="true" />
                    <article className="timeline-card surface spotlight p-6 sm:p-8" data-spotlight>
                      <header className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                        <div>
                          <h3 className="font-display text-[clamp(1.4rem,1.15rem+0.9vw,2rem)] leading-tight font-medium tracking-tight">
                            {item.position}
                          </h3>
                          <p className="mt-1 text-accent-3">{item.company}</p>
                        </div>
                        <div className="flex flex-wrap gap-2 sm:flex-col sm:items-end">
                          <span className="type-mono text-fg">{item.duration}</span>
                          <span className="type-mono text-[0.65rem] text-fg-3">
                            {[item.employmentType, item.location].filter(Boolean).join(" · ")}
                          </span>
                        </div>
                      </header>

                      <p className="mt-5 text-fg-2">{item.description}</p>

                      {item.responsibilities?.length ? (
                        <div className="mt-6">
                          <h4 className="type-mono text-[0.65rem] text-fg-3">{experienceSection.responsibilitiesLabel}</h4>
                          <ul className="mt-3 space-y-2">
                            {item.responsibilities.map((responsibility) => (
                              <li key={responsibility} className="flex gap-3 text-fg-2">
                                <span className="mt-[0.7em] h-px w-3 flex-none bg-accent-2" aria-hidden="true" />
                                <span>{responsibility}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      ) : null}

                      {item.technologies?.length ? (
                        <ul className="mt-6 flex flex-wrap gap-2" aria-label={experienceSection.technologiesLabel}>
                          {item.technologies.map((technology) => (
                            <li key={technology} className="tag">
                              {technology}
                            </li>
                          ))}
                        </ul>
                      ) : null}
                    </article>
                  </li>
                ))}
              </ol>
            </TimelineMotion>
          ) : null}

          {education.length > 0 ? (
            <div className="mt-20">
              <h3 className="flex items-center gap-4 font-display text-[clamp(1.5rem,1.2rem+1vw,2.2rem)] font-medium tracking-tight">
                {experienceSection.educationHeading}
                <span className="hairline flex-1" aria-hidden="true" />
              </h3>
              <ScrollReveal as="ul" className="mt-8 grid gap-4 sm:grid-cols-2" y={36}>
                {education.map((entry) => (
                  <li key={entry.id} className="surface spotlight p-6" data-spotlight>
                    <p className="type-mono text-accent-2">{entry.duration}</p>
                    <p className="mt-3 font-display text-lg font-medium tracking-tight">{entry.degree}</p>
                    <p className="text-accent-3">{entry.institution}</p>
                    {entry.description ? <p className="mt-3 text-sm text-fg-2">{entry.description}</p> : null}
                  </li>
                ))}
              </ScrollReveal>
            </div>
          ) : null}
        </div>
      </div>
    </section>
  );
}
