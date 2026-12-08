"use client";

import { setExperienceState, useExperience } from "@/lib/experience-store";
import { formatIndex } from "@/lib/utils";

/**
 * One skill category. Hovering, focusing or tapping a technology selects it
 * in the shared store, which drives both the 3D universe and the inspector.
 */
export default function SkillCard({ group, index }) {
  const active = useExperience((state) => state.activeSkill);
  const select = (skillIndex) => {
    if (active !== skillIndex) setExperienceState({ activeSkill: skillIndex });
  };

  return (
    <article className="surface spotlight p-5 sm:p-6" data-spotlight aria-labelledby={`skill-group-${group.id}`}>
      <header className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <h3 id={`skill-group-${group.id}`} className="flex items-baseline gap-3 font-display text-lg font-medium tracking-tight">
          <span className="type-mono text-[0.65rem] text-accent-2" aria-hidden="true">
            {formatIndex(index)}
          </span>
          {group.label}
        </h3>
        <p className="text-sm text-fg-3">{group.description}</p>
      </header>
      <ul className="mt-5 flex flex-wrap gap-2.5">
        {group.skills.map((skill) => (
          <li key={skill.name}>
            <button
              type="button"
              className="skill-chip"
              aria-pressed={active === skill.index}
              aria-controls="skill-inspector"
              onPointerEnter={(event) => {
                if (event.pointerType === "mouse") select(skill.index);
              }}
              onFocus={() => select(skill.index)}
              onClick={() => select(skill.index)}
            >
              <span className="skill-symbol" aria-hidden="true">
                {skill.symbol}
              </span>
              {skill.name}
            </button>
          </li>
        ))}
      </ul>
    </article>
  );
}
