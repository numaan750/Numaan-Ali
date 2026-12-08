import SectionHeading from "@/components/ui/SectionHeading";
import ProcessMotion from "@/components/sections/ProcessMotion";
import { portfolio } from "@/data/portfolio";
import { cn } from "@/lib/utils";

/**
 * Workflow milestones laid out in a zig-zag. Each node is a scene anchor, so
 * the WebGL pathway (or the SVG fallback) weaves through them.
 */
export default function Process() {
  const { processSection, process } = portfolio;

  return (
    <section id="process" className="section" aria-labelledby="process-title">
      <div className="container-x">
        <SectionHeading
          index="06"
          eyebrow={processSection.eyebrow}
          heading={processSection.heading}
          description={processSection.description}
          headingId="process-title"
          align="center"
        />

        <ProcessMotion className="relative mx-auto mt-16 max-w-6xl md:mt-24">
          <ol className="relative flex flex-col gap-14 md:gap-[clamp(4rem,9vh,7rem)]">
            {process.map((step, index) => {
              const flipped = index % 2 === 1;
              return (
                <li
                  key={step.number}
                  className="process-step relative grid grid-cols-[auto_1fr] items-start gap-5 md:grid-cols-12 md:items-center md:gap-8"
                  data-process-step
                >
                  <div
                    className={cn(
                      "flex md:col-span-2 md:justify-center",
                      flipped ? "md:order-2 md:col-start-9" : "md:col-start-3",
                    )}
                  >
                    <div data-scene-anchor={`process-${index}`} className="process-node" aria-hidden="true">
                      {step.number}
                    </div>
                  </div>

                  <div
                    className={cn("md:col-span-5", flipped ? "md:order-1 md:col-start-3 md:text-right" : "md:col-start-5")}
                    data-process-content
                  >
                    <h3 className="font-display text-[clamp(2rem,1.3rem+2.4vw,3.4rem)] leading-none font-semibold tracking-[-0.035em] uppercase">
                      <span className="sr-only">{step.number} </span>
                      {step.title}
                    </h3>
                    <p className="mt-4 text-[1.05rem] text-fg-2">{step.description}</p>
                    {step.details?.length ? (
                      <ul className={cn("mt-5 flex flex-wrap gap-2", flipped && "md:justify-end")}>
                        {step.details.map((detail) => (
                          <li key={detail} className="tag">
                            {detail}
                          </li>
                        ))}
                      </ul>
                    ) : null}
                    {step.deliverable ? (
                      <p className="mt-5 text-sm text-fg-3">
                        <span className="text-fg-2">{processSection.deliverableLabel}:</span> {step.deliverable}
                      </p>
                    ) : null}
                  </div>
                </li>
              );
            })}
          </ol>
        </ProcessMotion>
      </div>
    </section>
  );
}
