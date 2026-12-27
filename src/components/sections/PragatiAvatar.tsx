"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import styles from "./PragatiAvatar.module.css";

/**
 * Every pose leans on something, so each one sits on the top edge of a card.
 * `line` is how far down the picture her sleeves meet that edge; fingers and props hang below it.
 * `width` evens out the size of her face between pictures.
 */
const POSES = {
  wave: { width: 136, line: 0.915 },
  laptop: { width: 138, line: 0.925 },
  notes: { width: 132, line: 0.95 },
  peek: { width: 122, line: 0.835 },
  drone: { width: 150, line: 0.87 },
  thinking: { width: 134, line: 0.975 },
  point: { width: 144, line: 0.785 },
  plane: { width: 144, line: 0.95 },
  "thumbs-up": { width: 136, line: 0.92 },
} as const;

export type PragatiPose = keyof typeof POSES;

export const poseSrc = (pose: PragatiPose) => `/poses/perch-${pose}.webp`;

type PragatiAvatarProps = {
  pose: PragatiPose;
  /** Leave out to have her pop up whenever she scrolls into view. */
  shown?: boolean;
  className?: string;
};

/** Place inside a positioned element whose top edge is the top edge of the card. */
export default function PragatiAvatar({ pose, shown, className = "" }: PragatiAvatarProps) {
  const root = useRef<HTMLSpanElement>(null);
  const [inView, setInView] = useState(false);
  const { width, line } = POSES[pose];

  useEffect(() => {
    if (shown !== undefined || !root.current) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.intersectionRatio >= 0.6) setInView(true);
      else if (!entry.isIntersecting) setInView(false);
    }, { threshold: [0, 0.6] });
    observer.observe(root.current);
    return () => observer.disconnect();
  }, [shown]);

  return (
    <span
      ref={root}
      className={`${styles.avatar} ${className}`}
      style={{ "--pose-width": `${width}px`, "--pose-line": line } as CSSProperties}
      data-shown={shown ?? inView}
      aria-hidden="true"
    >
      <span className={styles.window}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img key={pose} src={poseSrc(pose)} alt="" width={600} height={480} className={styles.img} decoding="async" draggable={false} />
      </span>
    </span>
  );
}
