import SectionHeading from "@/components/ui/SectionHeading";
import ScrollReveal from "@/components/animations/ScrollReveal";
import CountUp from "@/components/animations/CountUp";
import AboutVisual from "@/components/sections/AboutVisual";
import { portfolio } from "@/data/portfolio";
import { getVisibleStats } from "@/lib/content";
import { formatIndex } from "@/lib/utils";

/** Developer introduction with a layered 3D portrait and real (configured) stats. */
export default function About() {
  const { about, site } = portfolio;
  const stats = getVisibleStats();

  return (
    <section id="about" className="section" aria-labelledby="about-title">
      <div className="container-x grid gap-14 lg:grid-cols-12 lg:gap-x-10 lg:gap-y-12">
        <SectionHeading
          index="02"
          eyebrow={about.eyebrow}
          heading={about.heading}
          headingId="about-title"
          className="lg:col-span-6 lg:row-start-1"
        />

        <div className="lg:col-span-5 lg:col-start-8 lg:row-span-2 lg:row-start-1">
          <div className="lg:sticky lg:top-[calc(var(--nav-h)+3rem)]">
            <AboutVisual image={about.image} alt={about.imageAlt} caption={about.imageCaption} initials={site.initials} />
          </div>
        </div>

        <div className="lg:col-span-6 lg:row-start-2">
          <ScrollReveal className="max-w-2xl space-y-6" stagger={0.1}>
            <p className="font-display text-[clamp(1.35rem,1.1rem+0.9vw,1.85rem)] leading-snug tracking-tight text-fg">
              {about.lead}
            </p>
            {about.paragraphs.map((paragraph, index) => (
              <p key={index} className="text-fg-2">
                {paragraph}
              </p>
            ))}
          </ScrollReveal>

          <div className="mt-14">
            <h3 className="type-mono text-fg-3">{about.expertiseHeading}</h3>
            <ScrollReveal as="ul" className="mt-5 grid border-t border-line sm:grid-cols-2 sm:gap-x-8" y={24} stagger={0.05}>
              {about.expertise.map((item, index) => (
                <li key={item} className="flex items-baseline gap-4 border-b border-line py-4">
                  <span className="type-mono text-[0.65rem] text-accent-2" aria-hidden="true">
                    {formatIndex(index)}
                  </span>
                  <span className="text-fg">{item}</span>
                </li>
              ))}
            </ScrollReveal>
          </div>

          {stats.length > 0 ? (
            <div className="mt-14">
              <h3 className="type-mono text-fg-3">{about.statsHeading}</h3>
              <ScrollReveal
                as="dl"
                className="mt-5 grid grid-cols-[repeat(auto-fit,minmax(min(100%,11rem),1fr))] gap-px overflow-hidden rounded-[var(--radius-lg)] border border-line bg-line"
                y={30}
              >
                {stats.map((stat) => (
                  <div key={stat.label} className="flex flex-col-reverse gap-2 bg-bg-2 p-6">
                    <dt className="text-sm text-fg-2">{stat.label}</dt>
                    <dd className="font-display text-[clamp(2.4rem,1.8rem+2vw,3.6rem)] font-medium leading-none tracking-tight">
                      <CountUp value={stat.value} suffix={stat.suffix} />
                    </dd>
                  </div>
                ))}
              </ScrollReveal>
            </div>
          ) : null}
        </div>
      </div>
    </section>
  );
}
