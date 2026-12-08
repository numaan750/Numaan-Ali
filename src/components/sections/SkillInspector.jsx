"use client";

import { useExperience } from "@/lib/experience-store";
import { formatIndex } from "@/lib/utils";

/** Accessible panel describing the selected technology (announced politely to screen readers). */
export default function SkillInspector({ skills, categoryLabels, panelLabel, hint }) {
  const active = useExperience((state) => state.activeSkill);
  const skill = skills[active] ?? skills[0];
  const index = skills.indexOf(skill);

  return (
    <div className="relative">
      {skill ? (
        <div
          id="skill-inspector"
          className="glass relative mx-auto max-w-md rounded-[var(--radius-lg)] p-5 sm:p-6"
          aria-live="polite"
        >
          <div className="flex items-start gap-4">
            <span className="grid h-14 w-14 flex-none place-items-center rounded-2xl bg-[linear-gradient(135deg,var(--accent),var(--accent-2))] font-mono text-lg text-bg">
              {skill.symbol}
            </span>
            <div className="min-w-0">
              <p className="type-mono text-[0.65rem] text-fg-3">
                {panelLabel} · {formatIndex(index)}/{formatIndex(skills.length - 1)}
              </p>
              <p className="mt-1.5 font-display text-2xl font-medium tracking-tight">{skill.name}</p>
              <p className="mt-0.5 text-sm text-accent-3">{categoryLabels[skill.category] ?? skill.category}</p>
            </div>
          </div>
          <p className="mt-4 text-fg-2">{skill.description}</p>
          <p className="mt-4 border-t border-line pt-3 text-xs text-fg-3">{hint}</p>
        </div>
      ) : null}
    </div>
  );
}
