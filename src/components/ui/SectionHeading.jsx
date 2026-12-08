import TextReveal from "@/components/animations/TextReveal";
import ScrollReveal from "@/components/animations/ScrollReveal";
import { cn } from "@/lib/utils";

/** Eyebrow + masked display heading + optional lead, shared by every section. */
export default function SectionHeading({
  index,
  eyebrow,
  heading,
  description,
  headingId,
  align = "left",
  className,
  children,
}) {
  const centered = align === "center";
  return (
    <header className={cn("flex flex-col gap-6", centered && "items-center text-center", className)}>
      <ScrollReveal y={16}>
        <p className="eyebrow">
          {index ? (
            <>
              <span className="eyebrow-index" aria-hidden="true">
                {index}
              </span>
              <span className="eyebrow-rule" aria-hidden="true" />
            </>
          ) : null}
          <span>{eyebrow}</span>
        </p>
      </ScrollReveal>
      <TextReveal as="h2" id={headingId} lines={heading} className="type-h2" />
      {description ? (
        <ScrollReveal y={24}>
          <p className={cn("type-lead max-w-xl", centered && "mx-auto")}>{description}</p>
        </ScrollReveal>
      ) : null}
      {children}
    </header>
  );
}
