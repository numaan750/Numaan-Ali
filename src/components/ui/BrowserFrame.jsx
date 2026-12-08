import { cn } from "@/lib/utils";

/** Minimal browser chrome around a project preview. */
export default function BrowserFrame({ url, children, className }) {
  return (
    <div className={cn("browser-frame", className)}>
      <div className="browser-bar" aria-hidden="true">
        <span className="browser-dots">
          <span />
          <span />
          <span />
        </span>
        <span className="browser-url">{url}</span>
        <span className="w-[2.1rem]" />
      </div>
      <div className="relative">{children}</div>
    </div>
  );
}
