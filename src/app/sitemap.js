import { getProjects, getProjectHref } from "@/lib/content";
import { getSiteUrl } from "@/lib/seo";

export default function sitemap() {
  const base = getSiteUrl();
  const lastModified = new Date();
  return [
    { url: `${base}/`, lastModified, changeFrequency: "monthly", priority: 1 },
    ...getProjects().map((project) => ({
      url: `${base}${getProjectHref(project.slug)}`,
      lastModified,
      changeFrequency: "yearly",
      priority: 0.8,
    })),
  ];
}
