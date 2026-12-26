"use client";

import { useCallback, useEffect, useId, useRef, useState } from "react";
import styles from "./ExperienceTimeline.module.css";

const TYPE_INTERVAL_MS = 24;
/** Reading time after a line is fully typed, before the bubble closes itself. */
const CLOSE_DELAY_MS = 5000;

type SpeechProps = { text: string; hint: boolean; onDone: () => void };

function Speech({ text, hint, onDone }: SpeechProps) {
  // Split by code point so an emoji is never cut in half.
  const characters = Array.from(text);
  const total = characters.length;
  const [typed, setTyped] = useState(0);

  useEffect(() => {
    let count = 0;
    const timer = setInterval(() => {
      count += 1;
      setTyped(count);
      if (count >= total) {
        clearInterval(timer);
        onDone();
      }
    }, TYPE_INTERVAL_MS);
    return () => clearInterval(timer);
  }, [total, onDone]);

  return (
    <>
      {/* The untyped part keeps its space, so the bubble never changes size. */}
      <span>
        {characters.slice(0, typed).join("")}
        <span className={styles.robotUntyped}>{characters.slice(typed).join("")}</span>
      </span>
      {hint && <small>Click me for more</small>}
    </>
  );
}

/** The robot drawing, with its floating and blinking. */
export function RobotFigure() {
  const id = useId().replace(/:/g, "");
  return (
    <svg className={styles.robot} viewBox="0 0 120 120" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id={`${id}-shell`} x1="30" y1="15" x2="87" y2="98" gradientUnits="userSpaceOnUse">
          <stop stopColor="#fff" /><stop offset="0.5" stopColor="#f1f5f9" /><stop offset="1" stopColor="#94a3b8" />
        </linearGradient>
        <linearGradient id={`${id}-face`} x1="35" y1="33" x2="82" y2="64" gradientUnits="userSpaceOnUse">
          <stop stopColor="#1e293b" /><stop offset="1" stopColor="#020617" />
        </linearGradient>
        <radialGradient id={`${id}-eye`}>
          <stop stopColor="#e6eaff" /><stop offset="0.6" stopColor="#b8c1fa" /><stop offset="1" stopColor="#525dc4" />
        </radialGradient>
      </defs>
      <ellipse className={styles.robotShadow} cx="61" cy="112" rx="24" ry="4" fill="#525dc4" fillOpacity=".16" />
      <g className={styles.robotBody}>
        <path d="M54 76h14v10H54z" fill="#64748b" />
        <path d="M42 81Q61 75 80 81L77 95Q74 106 61 109Q48 106 45 95Z" fill={`url(#${id}-shell)`} stroke="#cbd5e1" />
        <path d="M48 87Q61 81 74 87L72 97Q61 105 50 97Z" fill={`url(#${id}-face)`} />
        <path d="M61 98l-7-6c-5-5 3-9 7-4 4-5 12-1 7 4Z" fill="#b8c1fa" />
        <path d="M79 86Q91 87 91 97" stroke="#475569" strokeWidth="5" strokeLinecap="round" />
        <ellipse cx="92" cy="100" rx="6" ry="7" transform="rotate(-15 92 100)" fill={`url(#${id}-shell)`} stroke="#cbd5e1" />
        <path d="M43 85Q31 86 31 97" stroke="#475569" strokeWidth="5" strokeLinecap="round" />
        <ellipse cx="30" cy="100" rx="6" ry="7" transform="rotate(15 30 100)" fill={`url(#${id}-shell)`} stroke="#cbd5e1" />
        <rect x="26" y="34" width="10" height="27" rx="5" fill="#cbd5e1" />
        <rect x="86" y="34" width="10" height="27" rx="5" fill="#cbd5e1" />
        <path d="M31 43C31 7 91 7 91 43v12C91 86 31 86 31 55Z" fill={`url(#${id}-shell)`} stroke="#cbd5e1" />
        <g className={styles.robotFace}>
        <path d="M38 45Q61 37 84 45v17Q61 73 38 62Z" fill={`url(#${id}-face)`} />
        <path d="M40 44q21-6 42 0" stroke="white" strokeOpacity=".35" strokeWidth="2" strokeLinecap="round" />
        <g className={styles.robotEyes}>
          <ellipse cx="49" cy="53" rx="5" ry="5" fill={`url(#${id}-eye)`} />
          <ellipse cx="73" cy="53" rx="5" ry="5" fill={`url(#${id}-eye)`} />
        </g>
        <path className={styles.robotMouth} d="M58 64q3 2 6 0" stroke="#b8c1fa" strokeWidth="2" strokeLinecap="round" />
        </g>
        <path d="M61 18v-7" stroke="#94a3b8" strokeWidth="2.5" strokeLinecap="round" />
        <circle cx="61" cy="9" r="3" fill="#b8c1fa" />
      </g>
    </svg>
  );
}

type TimelineRobotProps = { lines: string[]; company: string; active: boolean };

export default function TimelineRobot({ lines, company, active }: TimelineRobotProps) {
  // Counts the lines spoken so far; 0 means the robot has not been hovered or tapped yet.
  const [turn, setTurn] = useState(0);
  const [open, setOpen] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [typed, setTyped] = useState(false);
  const [clicked, setClicked] = useState(false);
  const container = useRef<HTMLDivElement>(null);
  const finishTyping = useCallback(() => setTyped(true), []);

  const line = lines[(Math.max(turn, 1) - 1) % lines.length];
  const speaking = active && open;
  const talking = speaking && !typed;

  const speak = () => {
    setTurn((current) => current + 1);
    setTyped(false);
    setOpen(true);
  };

  useEffect(() => {
    if (!speaking || talking || hovered) return;
    const timer = setTimeout(() => setOpen(false), CLOSE_DELAY_MS);
    return () => clearTimeout(timer);
  }, [speaking, talking, hovered]);

  useEffect(() => {
    if (!speaking) return;
    const closeOutside = (event: PointerEvent) => {
      if (!container.current?.contains(event.target as Node)) setOpen(false);
    };
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("pointerdown", closeOutside);
    document.addEventListener("keydown", closeOnEscape);
    return () => {
      document.removeEventListener("pointerdown", closeOutside);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, [speaking]);

  return (
    <div ref={container} className={styles.robotInteraction} data-speaking={speaking} data-talking={talking}>
      <button
        type="button"
        className={styles.robotButton}
        onPointerEnter={(event) => {
          // Touch also fires this event, but a tap is already handled by onClick.
          if (event.pointerType !== "mouse") return;
          setHovered(true);
          speak();
        }}
        onPointerLeave={(event) => {
          if (event.pointerType !== "mouse") return;
          setHovered(false);
          setOpen(false);
        }}
        onClick={() => {
          setClicked(true);
          speak();
        }}
        aria-label={`Hear another fact about ${company}`}
      >
        <RobotFigure />
      </button>
      <span className={styles.robotSpeech} aria-hidden="true">
        {active && turn > 0 && <Speech key={turn} text={line} hint={!clicked && lines.length > 1} onDone={finishTyping} />}
      </span>
      {/* Announced only when asked for, so scrolling stays quiet for screen readers. */}
      <span className="sr-only" role="status">{speaking && clicked ? line : ""}</span>
    </div>
  );
}
