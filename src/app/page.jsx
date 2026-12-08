import IntroAnimation from "@/components/animations/IntroAnimation";
import SceneRoot from "@/components/three/SceneRoot";
import JsonLd from "@/components/ui/JsonLd";
import Hero from "@/components/sections/Hero";
import About from "@/components/sections/About";
import Skills from "@/components/sections/Skills";
import Projects from "@/components/sections/Projects";
import Experience from "@/components/sections/Experience";
import Process from "@/components/sections/Process";
import Contact from "@/components/sections/Contact";
import { portfolio } from "@/data/portfolio";
import { personJsonLd } from "@/lib/seo";
import { isContactConfigured, publicFileExists } from "@/lib/server-utils";

export default function HomePage() {
  const resumeAvailable = publicFileExists(portfolio.hero.secondaryCTA.href);

  return (
    <>
      <JsonLd data={personJsonLd()} />
      <IntroAnimation content={portfolio.intro} brandName={portfolio.site.brandName} />
      <SceneRoot />
      <main id="main" tabIndex={-1}>
        <Hero resumeAvailable={resumeAvailable} />
        <About />
        <Skills />
        <Projects />
        <Experience />
        <Process />
        <Contact formConfigured={isContactConfigured()} />
      </main>
    </>
  );
}
