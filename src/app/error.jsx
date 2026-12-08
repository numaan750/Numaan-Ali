"use client";

import Link from "next/link";
import { ArrowLeft, RotateCcw } from "lucide-react";
import { portfolio } from "@/data/portfolio";

export default function ErrorPage({ reset }) {
  const { errorPage } = portfolio;
  return (
    <main id="main" tabIndex={-1} className="grid min-h-svh place-items-center px-(--gutter) py-32">
      <div className="flex max-w-xl flex-col items-center text-center">
        <h1 className="type-h2">{errorPage.title}</h1>
        <p className="type-lead mt-6">{errorPage.description}</p>
        <div className="mt-10 flex flex-wrap justify-center gap-3">
          <button type="button" className="btn btn-primary" onClick={() => reset()}>
            <span className="btn-label">{errorPage.retry}</span>
            <span className="btn-icon" aria-hidden="true">
              <RotateCcw strokeWidth={1.75} />
            </span>
          </button>
          <Link href="/" className="btn btn-ghost">
            <span className="btn-label">{errorPage.home}</span>
            <span className="btn-icon" aria-hidden="true">
              <ArrowLeft strokeWidth={1.75} />
            </span>
          </Link>
        </div>
      </div>
    </main>
  );
}
