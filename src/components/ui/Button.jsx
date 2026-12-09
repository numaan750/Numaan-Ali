import Link from "next/link";
import { portfolio } from "@/data/portfolio";
import { cn, isExternalUrl } from "@/lib/utils";

/**
 * Pill button / link. Renders <button> without href, <a> for hashes, files,
 * mailto and external URLs, and next/link for internal routes.
 * `icon` is a rendered element (e.g. <ArrowUpRight />).
 */
export default function Button({
  href,
  children,
  variant = "primary",
  size,
  icon,
  iconMotion,
  download,
  className,
  ...rest
}) {
  const classes = cn(
    "btn",
    variant === "ghost" ? "btn-ghost" : "btn-primary",
    size === "compact" && "btn-compact",
    className,
  );
  const content = (
    <>
      <span className="btn-label" data-magnetic-label>
        {children}
      </span>
      {icon ? (
        <span className="btn-icon" aria-hidden="true">
          {icon}
        </span>
      ) : null}
    </>
  );
  const shared = { className: classes, "data-icon": iconMotion, ...rest };

  if (!href) {
    return (
      <button type="button" {...shared}>
        {content}
      </button>
    );
  }

  if (isExternalUrl(href)) {
    return (
      <a href={href} target="_blank" rel="noopener noreferrer" {...shared}>
        {content}
        <span className="sr-only"> {portfolio.ui.opensInNewTab}</span>
      </a>
    );
  }

  if (href.startsWith("#")) {
    return (
      <a
        href="/"
        data-scroll-section={href.slice(1)}
        download={download ? "" : undefined}
        {...shared}
      >
        {content}
      </a>
    );
  }

  if (href.startsWith("mailto:") || download) {
    return (
      <a href={href} download={download ? "" : undefined} {...shared}>
        {content}
      </a>
    );
  }

  return (
    <Link href={href} {...shared}>
      {content}
    </Link>
  );
}
