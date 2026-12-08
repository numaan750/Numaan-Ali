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

        <ProcessMotion className="relative mx-auto mt-16 max-w-6xl min-[35rem]:mt-24">
          <ol className="relative flex flex-col gap-14 min-[35rem]:gap-[clamp(4rem,9vh,7rem)]">
            {process.map((step, index) => {
              const flipped = index % 2 === 1;
              return (
                <li
                  key={step.number}
                  className="process-step relative grid grid-cols-[auto_1fr] items-start gap-5 min-[35rem]:grid-cols-12 min-[35rem]:items-center min-[35rem]:gap-8"
                  data-process-step
                >
                  <div
                    className={cn(
                      "flex min-[35rem]:col-span-2 min-[35rem]:justify-center",
                      flipped ? "min-[35rem]:order-2 min-[35rem]:col-start-9" : "min-[35rem]:col-start-3",
                    )}
                  >
                    <div data-scene-anchor={`process-${index}`} className="process-node" aria-hidden="true">
                      {step.number}
                    </div>
                  </div>

                  <div
                    className={cn(
                      "min-[35rem]:col-span-5",
                      flipped
                        ? "min-[35rem]:order-1 min-[35rem]:col-start-3 min-[35rem]:text-right"
                        : "min-[35rem]:col-start-5",
                    )}
                    data-process-content
                  >
                    <h3 className="font-display text-[clamp(2rem,1.3rem+2.4vw,3.4rem)] leading-none font-semibold tracking-[-0.035em] uppercase">
                      <span className="sr-only">{step.number} </span>
                      {step.title}
                    </h3>
                    <p className="mt-4 text-[1.05rem] text-fg-2">{step.description}</p>
                    {step.details?.length ? (
                      <ul className={cn("mt-5 flex flex-wrap gap-2", flipped && "min-[35rem]:justify-end")}>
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
