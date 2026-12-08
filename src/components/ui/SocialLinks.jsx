import { ArrowUpRight } from "lucide-react";
import { portfolio } from "@/data/portfolio";
import { getSocialLinks } from "@/lib/content";
import { cn } from "@/lib/utils";

/** Text-based profile links. Renders nothing until a URL is configured. */
export default function SocialLinks({ className, linkClassName, label }) {
  const links = getSocialLinks();
  if (links.length === 0) return null;

  return (
    <ul className={cn("flex flex-wrap items-center gap-x-6 gap-y-3", className)} aria-label={label}>
      {links.map((link) => (
        <li key={link.name}>
          <a
            href={link.url}
            target="_blank"
            rel="noopener noreferrer"
            className={cn(
              "group inline-flex items-center gap-1.5 text-sm text-fg-2 transition-colors hover:text-fg",
              linkClassName,
            )}
          >
            <span className="link-underline">{link.name}</span>
            <ArrowUpRight
              aria-hidden="true"
              className="h-3.5 w-3.5 transition-transform duration-500 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
              strokeWidth={1.75}
            />
            <span className="sr-only"> {portfolio.ui.opensInNewTab}</span>
          </a>
        </li>
      ))}
    </ul>
  );
}
