"use client";

import { useEffect, useRef, useState } from "react";
import { Check, Copy } from "lucide-react";

/** Copies the email address; falls back to opening the mail client. */
export default function CopyEmail({ email, label, copiedLabel }) {
  const [copied, setCopied] = useState(false);
  const timerRef = useRef(0);

  useEffect(() => () => window.clearTimeout(timerRef.current), []);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(email);
      setCopied(true);
      window.clearTimeout(timerRef.current);
      timerRef.current = window.setTimeout(() => setCopied(false), 2200);
    } catch {
      window.location.href = `mailto:${email}`;
    }
  };

  return (
    <button type="button" className="icon-btn flex-none" onClick={copy} aria-label={label}>
      {copied ? (
        <Check aria-hidden="true" className="h-4 w-4 text-success" strokeWidth={1.75} />
      ) : (
        <Copy aria-hidden="true" className="h-4 w-4" strokeWidth={1.75} />
      )}
      <span role="status" className="sr-only">
        {copied ? copiedLabel : ""}
      </span>
    </button>
  );
}
