"use client";

import { useState, type CSSProperties } from "react";
import Image from "next/image";
import type { Skill, SkillCategory } from "@/data/skills";
import styles from "./SkillsExplorer.module.css";

function SkillLabel({ skill }: { skill: Skill }) {
  return (
    <>
      <span className={styles.logo} aria-hidden="true">
        <Image src={`/logos/skills/${skill.logo}`} alt="" width={18} height={18} />
      </span>
      {skill.name}
    </>
  );
}

type SkillPillsProps = { category: SkillCategory; headingId?: string; hint?: boolean };

/** One category of skills. The line above the pills tells where the hovered, focused or tapped skill was used. */
export default function SkillPills({ category, headingId, hint = false }: SkillPillsProps) {
  const [hovered, setHovered] = useState<Skill | null>(null);
  // Clicked, tapped or reached by keyboard: comes back when the mouse leaves.
  const [pinned, setPinned] = useState<Skill | null>(null);
  const active = hovered ?? pinned;
  const pin = (skill: Skill) => {
    setHovered(null);
    setPinned(skill);
  };
  const hasUsage = category.skills.some((skill) => skill.usedIn);

  return (
    <>
      <header className={styles.groupHeader}>
        {headingId && (
          <span className={styles.groupIcon} aria-hidden="true">
            <span className="material-symbols-outlined">{category.icon}</span>
          </span>
        )}
        <div className={styles.groupText}>
          {headingId && <h4 id={headingId} className={styles.groupTitle}>{category.title}</h4>}
          {/* Each skill button carries the same words in its label, so this line is visual only. */}
          <p className={styles.caption} aria-hidden="true">
            {active?.usedIn ? (
              <span key={active.name} className={styles.usage}>
                <strong>{active.name}</strong> used in {active.usedIn.join(", ")}
              </span>
            ) : (
              <span>
                {category.skills.length} skills
                {hasUsage && hint && (
                  <>
                    <span className={styles.hoverHint}> · hover one to see where I used it</span>
                    <span className={styles.tapHint}> · tap one to see where I used it</span>
                  </>
                )}
              </span>
            )}
          </p>
        </div>
      </header>
      <ul className={styles.pills} onPointerLeave={(event) => { if (event.pointerType === "mouse") setHovered(null); }}>
        {category.skills.map((skill, index) => (
          <li key={skill.name} style={{ "--skill-delay": `${index * 40}ms` } as CSSProperties}>
            {skill.usedIn ? (
              <button
                type="button"
                className={styles.pill}
                data-active={active === skill}
                aria-label={`${skill.name}, used in ${skill.usedIn.join(", ")}`}
                onPointerOver={(event) => { if (event.pointerType === "mouse") setHovered(skill); }}
                onFocus={() => pin(skill)}
                onBlur={() => setPinned(null)}
                onClick={() => pin(skill)}
              >
                <SkillLabel skill={skill} />
              </button>
            ) : (
              <span className={styles.pill} onPointerOver={() => setHovered(null)}>
                <SkillLabel skill={skill} />
              </span>
            )}
          </li>
        ))}
      </ul>
    </>
  );
}
