"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import Image from "next/image";
import type { Education } from "@/data/education";
import { followPointer, revealOnScroll } from "@/lib/card-motion";
import styles from "./EducationCards.module.css";

export default function EducationCards({ education }: { education: Education[] }) {
  const grid = useRef<HTMLOListElement>(null);

  useEffect(() => revealOnScroll(grid.current, 0.3), []);

  return (
    <ol ref={grid} className={styles.grid}>
      {education.map((entry, index) => (
        <li
          key={entry.id}
          className={styles.item}
          style={{ "--reveal-delay": `${index * 120}ms`, "--accent": entry.accent } as CSSProperties}
        >
          <article className={styles.card} onPointerMove={followPointer} data-single={entry.qualifications.length === 1}>
            <Image className={styles.watermark} src={entry.logo} alt="" width={320} height={320} />
            <div className={styles.header}>
              <span className={styles.logo}>
                <Image src={entry.logo} alt="" width={56} height={56} />
              </span>
              <p className={styles.institution}>{entry.institution}</p>
              {entry.current && <span className={styles.current}>Currently studying</span>}
            </div>
            <ul className={styles.qualifications}>
              {entry.qualifications.map((qualification) => (
                <li key={qualification.title}>
                  <h4 className={styles.title}>{qualification.title}</h4>
                  <p className={styles.meta}>
                    <span>{qualification.period}</span>
                    <strong>{qualification.score}</strong>
                  </p>
                </li>
              ))}
            </ul>
          </article>
        </li>
      ))}
    </ol>
  );
}
