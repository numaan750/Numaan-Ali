import { Fragment } from "react";
import { parseAccent } from "@/lib/utils";

/** Renders copy where *asterisk-wrapped* words get the accent treatment. */
export default function AccentText({ text }) {
  return parseAccent(text).map((segment, index) =>
    segment.accent ? (
      <span key={index} className="text-accent">
        {segment.text}
      </span>
    ) : (
      <Fragment key={index}>{segment.text}</Fragment>
    ),
  );
}
