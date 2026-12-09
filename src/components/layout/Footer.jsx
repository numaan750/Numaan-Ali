import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import GeoMark from "@/components/ui/GeoMark";
import SocialLinks from "@/components/ui/SocialLinks";
import AccentText from "@/components/ui/AccentText";
import BackToTop from "@/components/layout/BackToTop";
import LocalTime from "@/components/layout/LocalTime";
import MagneticButton from "@/components/animations/MagneticButton";
import ScrollReveal from "@/components/animations/ScrollReveal";
import { portfolio } from "@/data/portfolio";
import { getEmailHref, getProjectHref } from "@/lib/content";
import { hasText, toSiteHref } from "@/lib/utils";

/** Closing statement, sitemap-style links, contact details and a CSS 3D floor. */
export default function Footer() {
  const { site, footer, navigation, projects, contact, navbar, ui } = portfolio;
  const year = new Date().getFullYear();
  const emailHref = getEmailHref();

  return (
    <footer className="site-footer relative" aria-labelledby="footer-title">
      <div className="footer-grid-floor" aria-hidden="true" />

      <div className="container-x relative pt-[clamp(5rem,10vw,9rem)]">
        <ScrollReveal className="flex flex-col gap-10 border-b border-line pb-14 lg:flex-row lg:items-end lg:justify-between">
          <h2 id="footer-title" className="type-h2 max-w-4xl">
            {footer.statement.map((line, index) => (
              <span key={index} className="block">
                <AccentText text={line} />
                {index < footer.statement.length - 1 ? " " : null}
              </span>
            ))}
          </h2>
          <div>
            <MagneticButton>
              <Link
                href={toSiteHref(navbar.cta.href)}
                prefetch={true}
                className="btn btn-primary"
                data-scroll-section={navbar.cta.href.startsWith("#") ? navbar.cta.href.slice(1) : undefined}
              >
                <span className="btn-label" data-magnetic-label>
                  {navbar.cta.label}
                </span>
                <span className="btn-icon" aria-hidden="true">
                  <ArrowUpRight strokeWidth={1.75} />
                </span>
              </Link>
            </MagneticButton>
          </div>
        </ScrollReveal>

        <div className="grid gap-12 py-14 sm:grid-cols-2 lg:grid-cols-12 lg:gap-8">
          <div className="sm:col-span-2 lg:col-span-4">
            <div className="flex items-center gap-4">
              <div className="footer-geo grid h-[84px] w-[84px] place-items-center">
                <GeoMark />
              </div>
              <div>
                <p className="font-display text-xl font-medium tracking-tight">{site.name}</p>
                <p className="text-sm text-fg-2">{site.role}</p>
              </div>
            </div>
            <p className="mt-6 max-w-xs text-fg-2">{footer.tagline}</p>
          </div>

          <nav className="lg:col-span-2" aria-labelledby="footer-nav-title">
            <h3 id="footer-nav-title" className="type-mono text-fg-3">
              {footer.navigationHeading}
            </h3>
            <ul className="mt-5 space-y-2.5">
              {navigation.map((link) => (
                <li key={link.href}>
                  <Link
                    href={toSiteHref(link.href)}
                    className="link-underline text-fg-2 hover:text-fg"
                    data-scroll-section={link.href.startsWith("#") ? link.href.slice(1) : undefined}
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div className="lg:col-span-3">
            <h3 className="type-mono text-fg-3">{footer.projectsHeading}</h3>
            <ul className="mt-5 space-y-2.5">
              {projects.map((project) => (
                <li key={project.slug}>
                  <Link href={getProjectHref(project.slug)} prefetch={true} className="link-underline text-fg-2 hover:text-fg">
                    {project.title}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="flex flex-col gap-6 sm:col-span-2 lg:col-span-3">
            <h3 className="type-mono text-fg-3">{footer.connectHeading}</h3>
            {emailHref ? (
              <a href={emailHref} className="link-underline w-fit break-all font-display text-lg text-fg">
                {contact.email}
              </a>
            ) : null}
            <SocialLinks className="flex-col items-start gap-y-2.5" />
            <div>
              <BackToTop label={ui.backToTop} />
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-4 border-t border-line py-8 text-sm text-fg-3 md:flex-row md:items-center md:justify-between">
          <p>
            © {year} {site.name}. {footer.copyright}
          </p>
          <p>{footer.credit}</p>
          {hasText(site.timeZone) ? (
            <LocalTime label={footer.localTimeLabel} timeZone={site.timeZone} locale={site.locale.replace("_", "-")} />
          ) : null}
        </div>
      </div>

      <p
        aria-hidden="true"
        className="footer-wordmark pointer-events-none mt-4 px-(--gutter) text-center"
        style={{ "--chars": Math.max(site.name.length, 4) }}
      >
        {site.name}
      </p>
    </footer>
  );
}
