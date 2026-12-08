import { portfolio } from "@/data/portfolio";
import { siteConfig } from "@/config/site";

export default function manifest() {
  const { site, seo } = portfolio;
  return {
    name: seo.title,
    short_name: site.initials || site.name,
    description: seo.description,
    start_url: "/",
    display: "standalone",
    background_color: siteConfig.themeColor,
    theme_color: siteConfig.themeColor,
    icons: [{ src: site.favicon, sizes: "any", type: "image/svg+xml" }],
  };
}
