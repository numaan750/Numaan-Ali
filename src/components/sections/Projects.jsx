import SectionHeading from "@/components/ui/SectionHeading";
import ProjectCard from "@/components/ui/ProjectCard";
import ProjectsStack from "@/components/sections/ProjectsStack";
import { portfolio } from "@/data/portfolio";

/** Featured work, rendered automatically from `portfolio.projects`. */
export default function Projects() {
  const { projectsSection, projects, ui } = portfolio;
  const labels = {
    view: projectsSection.viewProject,
    live: projectsSection.liveLabel,
    source: projectsSection.sourceLabel,
    stack: projectsSection.stackLabel,
    cursor: ui.cursorView,
    newTab: ui.opensInNewTab,
  };

  return (
    <section id="projects" className="section" aria-labelledby="projects-title">
      <div className="container-x">
        <SectionHeading
          index="04"
          eyebrow={projectsSection.eyebrow}
          heading={projectsSection.heading}
          description={projectsSection.description}
          headingId="projects-title"
        />
        <div className="mt-14 lg:mt-20">
          <ProjectsStack>
            {projects.map((project, index) => (
              <ProjectCard key={project.slug} project={project} index={index} total={projects.length} labels={labels} />
            ))}
          </ProjectsStack>
        </div>
      </div>
    </section>
  );
}
