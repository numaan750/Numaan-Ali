import { ImageResponse } from "next/og";
import OgCard from "@/components/ui/OgCard";
import { portfolio } from "@/data/portfolio";
import { getProject } from "@/lib/content";
import { getSiteUrl } from "@/lib/seo";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const alt = `${portfolio.site.name} — project case study`;

export default async function Image({ params }) {
  const { slug } = await params;
  const project = getProject(slug);
  return new ImageResponse(
    (
      <OgCard
        eyebrow={project ? project.category : portfolio.site.role}
        title={project ? project.title : portfolio.site.name}
        subtitle={project ? project.description : portfolio.seo.description}
        footer={`${new URL(getSiteUrl()).host} · ${portfolio.site.name}`}
      />
    ),
    size,
  );
}
