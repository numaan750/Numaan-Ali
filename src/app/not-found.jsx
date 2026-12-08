import { ArrowLeft } from "lucide-react";
import Button from "@/components/ui/Button";
import GeoMark from "@/components/ui/GeoMark";
import { portfolio } from "@/data/portfolio";

export const metadata = {
  title: portfolio.notFound.title,
  robots: { index: false },
};

export default function NotFound() {
  const { notFound } = portfolio;
  return (
    <main id="main" tabIndex={-1} className="relative grid min-h-svh place-items-center overflow-clip px-(--gutter) py-32">
      <div className="pointer-events-none absolute inset-0 grid place-items-center opacity-40 [&_.geo]:[--geo-scale:2.2]" aria-hidden="true">
        <GeoMark />
      </div>
      <div className="relative flex max-w-xl flex-col items-center text-center">
        <p className="type-mono text-accent-2">{notFound.code}</p>
        <h1 className="type-h2 mt-6">{notFound.title}</h1>
        <p className="type-lead mt-6">{notFound.description}</p>
        <div className="mt-10">
          <Button href="/" icon={<ArrowLeft strokeWidth={1.75} />}>
            {notFound.cta}
          </Button>
        </div>
      </div>
    </main>
  );
}
