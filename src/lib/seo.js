import { portfolio } from "@/data/portfolio";
import { getProjectHref, getSocialLinks } from "@/lib/content";
import { hasText } from "@/lib/utils";

const PLACEHOLDER_HOST = "your-domain.com";

/** "localhost:3000" → "http://localhost:3000", "example.com" → "https://example.com". */
function toOrigin(value) {
  if (!hasText(value) || value.includes(PLACEHOLDER_HOST)) return null;
  const trimmed = value.trim();
  const hasProtocol = /^[a-z][a-z\d+.-]*:\/\//i.test(trimmed);
  const isLocal = /^(localhost|127\.0\.0\.1|\[::1\])(:\d+)?(\/|$)/i.test(trimmed);
  const candidate = hasProtocol ? trimmed : `${isLocal ? "http" : "https"}://${trimmed}`;
  try {
    const url = new URL(candidate);
    return url.protocol === "http:" || url.protocol === "https:" ? url.origin : null;
  } catch {
    return null;
  }
}

/**
 * Absolute site origin. Priority: NEXT_PUBLIC_SITE_URL → portfolio.site.url
 * → Vercel's production domain (while the placeholder is in place) → localhost.
 */
export function getSiteUrl() {
  return (
    toOrigin(process.env.NEXT_PUBLIC_SITE_URL) ??
    toOrigin(portfolio.site.url) ??
    toOrigin(process.env.VERCEL_PROJECT_PRODUCTION_URL) ??
    "http://localhost:3000"
  );
}

export function absoluteUrl(path = "/") {
  return new URL(path, getSiteUrl()).toString();
}

/** Custom social image from the data file, otherwise the generated one. */
export function getDefaultOgImage() {
  return hasText(portfolio.seo.ogImage) ? portfolio.seo.ogImage : "/og";
}

export function buildRootMetadata() {
  const { seo, site } = portfolio;
  const ogImage = getDefaultOgImage();

  return {
    metadataBase: new URL(getSiteUrl()),
    title: { default: seo.title, template: seo.titleTemplate },
    description: seo.description,
    keywords: seo.keywords,
    applicationName: site.brandName,
    authors: [{ name: site.name, url: getSiteUrl() }],
    creator: site.name,
    alternates: { canonical: "/" },
    openGraph: {
      type: "website",
      locale: site.locale,
      url: "/",
      siteName: site.brandName,
      title: seo.title,
      description: seo.description,
      images: [{ url: ogImage, width: 1200, height: 630, alt: seo.title }],
    },
    twitter: {
      card: "summary_large_image",
      title: seo.title,
      description: seo.description,
      images: [ogImage],
      ...(hasText(seo.twitterHandle) ? { creator: seo.twitterHandle } : {}),
    },
    icons: {
      icon: [{ url: site.favicon, type: "image/svg+xml" }],
    },
    robots: { index: true, follow: true },
    formatDetection: { email: false, telephone: false, address: false },
  };
}

/** Metadata for /projects/[slug]. The page's opengraph-image file supplies the image. */
export function buildProjectMetadata(project) {
  const path = getProjectHref(project.slug);
  const title = project.title;
  const description = project.description;
  return {
    title,
    description,
    keywords: [...project.technologies, project.category],
    alternates: { canonical: path },
    openGraph: {
      type: "article",
      url: path,
      title: `${title} — ${portfolio.site.name}`,
      description,
      siteName: portfolio.site.brandName,
      locale: portfolio.site.locale,
    },
    twitter: {
      card: "summary_large_image",
      title: `${title} — ${portfolio.site.name}`,
      description,
      ...(hasText(portfolio.seo.twitterHandle) ? { creator: portfolio.seo.twitterHandle } : {}),
    },
  };
}

export function personJsonLd() {
  const { site, seo, contact } = portfolio;
  return {
    "@context": "https://schema.org",
    "@type": "Person",
    name: site.name,
    jobTitle: site.role,
    description: seo.description,
    url: getSiteUrl(),
    image: absoluteUrl(site.logo),
    ...(hasText(contact.email) ? { email: `mailto:${contact.email}` } : {}),
    ...(hasText(site.location) ? { address: { "@type": "PostalAddress", addressLocality: site.location } } : {}),
    knowsAbout: portfolio.skills.map((skill) => skill.name),
    sameAs: getSocialLinks().map((link) => link.url),
  };
}

export function projectJsonLd(project) {
  return {
    "@context": "https://schema.org",
    "@type": "CreativeWork",
    name: project.title,
    headline: project.title,
    description: project.description,
    genre: project.category,
    ...(hasText(project.year) ? { dateCreated: project.year } : {}),
    url: absoluteUrl(getProjectHref(project.slug)),
    image: absoluteUrl(project.image),
    keywords: project.technologies.join(", "),
    author: { "@type": "Person", name: portfolio.site.name, url: getSiteUrl() },
    ...(hasText(project.liveUrl) ? { sameAs: project.liveUrl } : {}),
  };
}
