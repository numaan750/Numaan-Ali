import SectionHeading from "@/components/ui/SectionHeading";
import SkillCard from "@/components/ui/SkillCard";
import SkillInspector from "@/components/sections/SkillInspector";
import ScrollReveal from "@/components/animations/ScrollReveal";
import { portfolio } from "@/data/portfolio";
import { getSkillGroups } from "@/lib/content";

/** Technology toolkit: accessible categorised list + selected-technology panel. */
export default function Skills() {
  const { skillsSection, skills, skillCategories } = portfolio;
  const groups = getSkillGroups();
  const categoryLabels = Object.fromEntries(skillCategories.map((category) => [category.id, category.label]));

  return (
    <section id="skills" className="section" aria-labelledby="skills-title">
      <div className="container-x grid gap-14 lg:grid-cols-12 lg:gap-x-10 lg:gap-y-12">
        <SectionHeading
          index="03"
          eyebrow={skillsSection.eyebrow}
          heading={skillsSection.heading}
          description={skillsSection.description}
          headingId="skills-title"
          className="lg:col-span-6 lg:row-start-1"
        />

        <div className="lg:col-span-6 lg:col-start-7 lg:row-span-2 lg:row-start-1">
          <div className="lg:sticky lg:top-[calc(var(--nav-h)+2rem)]">
            <SkillInspector
              skills={skills}
              categoryLabels={categoryLabels}
              panelLabel={skillsSection.panelLabel}
              hint={skillsSection.hint}
            />
          </div>
        </div>

        <ScrollReveal className="flex flex-col gap-4 lg:col-span-6 lg:row-start-2" y={36} stagger={0.08}>
          {groups.map((group, index) => (
            <SkillCard key={group.id} group={group} index={index} />
          ))}
        </ScrollReveal>
      </div>
    </section>
  );
}
