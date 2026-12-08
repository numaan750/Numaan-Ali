import { ImageResponse } from "next/og";
import OgCard from "@/components/ui/OgCard";
import { portfolio } from "@/data/portfolio";
import { getSiteUrl } from "@/lib/seo";
import { stripAccent } from "@/lib/utils";

/* Generated 1200×630 social image for the home page (static at build time).
   Set `seo.ogImage` in portfolio.js to use your own image instead. */
export const dynamic = "force-static";

export function GET() {
  const { site, hero } = portfolio;
  return new ImageResponse(
    (
      <OgCard
        eyebrow={site.role}
        title={site.name}
        subtitle={hero.heading.map(stripAccent).join(" ")}
        footer={new URL(getSiteUrl()).host}
      />
    ),
    { width: 1200, height: 630 },
  );
}
