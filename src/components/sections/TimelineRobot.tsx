"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import PragatiAvatar, { type PragatiPose } from "./PragatiAvatar";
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

type TimelineRobotProps = {
  lines: string[];
  company: string;
  active: boolean;
  pose: PragatiPose;
};

export default function TimelineRobot({ lines, company, active, pose }: TimelineRobotProps) {
  // Counts the lines spoken so far; 0 means the avatar has not been hovered or tapped yet.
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
        <PragatiAvatar pose={pose} shown={active} reacting={speaking} talking={talking} className={styles.avatar} />
      </button>
      <span className={styles.robotSpeech} aria-hidden="true">
        {active && turn > 0 && <Speech key={turn} text={line} hint={!clicked && lines.length > 1} onDone={finishTyping} />}
      </span>
      {/* Announced only when asked for, so scrolling stays quiet for screen readers. */}
      <span className="sr-only" role="status">{speaking && clicked ? line : ""}</span>
    </div>
  );
}
