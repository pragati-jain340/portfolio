"use client";

import { useEffect, useRef, useState, type CSSProperties, type PointerEvent } from "react";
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
/** Twelve frames side by side, from the pose to its reaction. */
export const reactionSrc = (pose: PragatiPose) => `/poses/react-${pose}.webp`;

/** Time she takes to get down behind the card before changing pose; matches the CSS. */
const DUCK_MS = 240;
/** How long a tap keeps her reacting on touch screens, where there is no hover. */
const TAP_REACTION_MS = 2600;

const poseStyle = (pose: PragatiPose) =>
  ({ "--pose-width": `${POSES[pose].width}px`, "--pose-line": POSES[pose].line }) as CSSProperties;

type PragatiAvatarProps = {
  pose: PragatiPose;
  /** Leave out to have her pop up whenever she scrolls into view. */
  shown?: boolean;
  /** Plays her reaction while true. Leave out to have her react to being hovered or tapped. */
  reacting?: boolean;
  /** Keeps to the pose itself, with no reaction pictures. */
  still?: boolean;
  /** Nods along while a line is being typed out. */
  talking?: boolean;
  /** A little message beside her, shown only while she is reacting. */
  says?: string;
  className?: string;
};

/** Place inside a positioned element whose top edge is the top edge of the card. */
export default function PragatiAvatar({ pose: wanted, says, shown, reacting, still = false, talking = false, className = "" }: PragatiAvatarProps) {
  const root = useRef<HTMLSpanElement>(null);
  const strip = useRef<HTMLImageElement>(null);
  const tapTimer = useRef(0);
  const [inView, setInView] = useState(false);
  const [touched, setTouched] = useState(false);
  const [readyPose, setReadyPose] = useState<PragatiPose | null>(null);
  // Two poses are never blended: she ducks behind the card, changes there and pops back up.
  const [pose, setPose] = useState(wanted);
  const ducking = wanted !== pose;

  const selfReacting = !still && reacting === undefined;
  const visible = shown ?? inView;
  const ready = readyPose === pose;

  useEffect(() => {
    if (shown !== undefined || !root.current) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.intersectionRatio >= 0.6) setInView(true);
      else if (!entry.isIntersecting) setInView(false);
    }, { threshold: [0, 0.6] });
    observer.observe(root.current);
    return () => observer.disconnect();
  }, [shown]);

  useEffect(() => () => window.clearTimeout(tapTimer.current), []);

  useEffect(() => {
    if (wanted === pose) return;
    let cancelled = false;
    let timer = 0;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const hidden = new Promise<void>((resolve) => { timer = window.setTimeout(resolve, still ? 0 : DUCK_MS); });
    const next = new window.Image();
    next.src = poseSrc(wanted);
    // Come back up only once the new picture can be painted.
    Promise.all([hidden, next.decode().catch(() => {})]).then(() => { if (!cancelled) setPose(wanted); });
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [wanted, pose]);

  // Swap the film strip in only once it is decoded; otherwise she would vanish for a moment.
  useEffect(() => {
    const img = strip.current;
    if (!img) return;
    let cancelled = false;
    const prepare = () => {
      img.decode().then(() => { if (!cancelled) setReadyPose(pose); }).catch(() => {});
    };
    // The image may already have loaded before this effect runs.
    if (img.complete && img.naturalWidth) prepare();
    else img.addEventListener("load", prepare, { once: true });
    return () => {
      cancelled = true;
      img.removeEventListener("load", prepare);
    };
  }, [pose]);

  const react = (event: PointerEvent, on: boolean) => {
    if (event.pointerType !== "mouse") return;
    window.clearTimeout(tapTimer.current);
    setTouched(on);
  };

  const handlers = selfReacting
    ? {
        onPointerEnter: (event: PointerEvent) => react(event, true),
        onPointerLeave: (event: PointerEvent) => react(event, false),
        onPointerUp: (event: PointerEvent) => {
          if (event.pointerType === "mouse") return;
          setTouched(true);
          window.clearTimeout(tapTimer.current);
          tapTimer.current = window.setTimeout(() => setTouched(false), TAP_REACTION_MS);
        },
      }
    : undefined;

  const isReacting = !still && ready && visible && (reacting ?? touched);

  return (
      <span
        ref={root}
        className={`${styles.avatar} ${className}`}
        style={poseStyle(pose)}
        data-shown={visible}
        data-reacting={isReacting}
        data-duck={ducking}
        data-talking={talking}
        data-touchable={selfReacting && visible}
        aria-hidden="true"
        {...handlers}
      >
        {says && isReacting && <span className={styles.say}>{says}</span>}
        <span className={styles.window}>
          <span className={styles.figure}>
            <span className={styles.body} data-ready={ready}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img key={pose} src={poseSrc(pose)} alt="" width={600} height={480} className={styles.img} decoding="async" draggable={false} />
              {!still && <span className={styles.reel}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  key={pose}
                  ref={strip}
                  src={reactionSrc(pose)}
                  alt=""
                  className={styles.strip}
                  loading="lazy"
                  decoding="async"
                  draggable={false}
                />
              </span>}
            </span>
          </span>
        </span>
      </span>
  );
}
