"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { motion, useInView } from "motion/react";
import { achievementsData as achievements, type Achievement } from "@/data/achievements";
import styles from "./Achievements.module.css";

const AUTO_CYCLE_MS = 6500;
const SWIPE_PX = 36;
const count = achievements.length;
const ease = [0.22, 1, 0.36, 1] as const;

/** How each photo lies in the pile, from the top one to the bottom one. */
const POSES = [
  { x: "0%", y: "0%", rotate: -2 },
  { x: "13%", y: "-4%", rotate: 6 },
  { x: "-13%", y: "-3%", rotate: -9 },
  { x: "5%", y: "-10%", rotate: 12 },
];
const SQUARED = { x: "0%", y: "0%", rotate: 0 };

/** The photo that is being moved by hand: to the back, or up to the top. */
type Move = { index: number; to: "back" | "top" };

function photoAnimation(index: number, active: number, move: Move | null, dealt: boolean) {
  const depth = (index - active + count) % count;
  const pose = dealt ? POSES[Math.min(depth, POSES.length - 1)] : SQUARED;
  const zIndex = count - depth;
  if (move?.index !== index) {
    return { animate: { ...pose, zIndex }, transition: { duration: 0.55, ease, zIndex: { duration: 0 } } };
  }
  const side = move.to === "back" ? 1 : -1;
  const under = move.to === "back" ? count + 1 : 0;
  return {
    animate: {
      x: [null, `${side * 40}%`, pose.x],
      y: [null, "-6%", pose.y],
      rotate: [null, side * 13, pose.rotate],
      zIndex: [under, under, zIndex, zIndex],
    },
    transition: { duration: 0.75, ease: "easeInOut" as const, times: [0, 0.45, 1], zIndex: { duration: 0.75, times: [0, 0.45, 0.46, 1] } },
  };
}

function Description({ description, keyPhrase }: Achievement) {
  const [before, after] = description.split(keyPhrase);
  return <p className={styles.description}>{before}<strong>{keyPhrase}</strong>{after}</p>;
}

export default function Achievements() {
  const [{ active, move }, setPile] = useState<{ active: number; move: Move | null }>({ active: 0, move: null });
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [dealt, setDealt] = useState(false);
  const stage = useRef<HTMLDivElement>(null);
  const swipeStart = useRef<number | null>(null);
  const inView = useInView(stage, { amount: 0.3 });
  const playing = inView && !hovered && !focused;

  // Reset the photo pile only when completely offscreen so it fans out again on every visit without snapping while visible.
  useEffect(() => {
    const element = stage.current;
    if (!element || !("IntersectionObserver" in window)) {
      setDealt(true);
      return;
    }
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry) return;
      if (entry.intersectionRatio >= 0.3) setDealt(true);
      else if (!entry.isIntersecting) setDealt(false);
    }, { threshold: [0, 0.3] });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  const next = () => setPile(({ active: top }) => ({ active: (top + 1) % count, move: { index: top, to: "back" } }));
  const bringToTop = (index: number) => setPile({ active: index, move: { index, to: "top" } });
  const previous = () => bringToTop((active - 1 + count) % count);

  useEffect(() => {
    if (!playing) return;
    const timer = window.setTimeout(next, AUTO_CYCLE_MS);
    return () => window.clearTimeout(timer);
  }, [active, playing]);

  const handleKeyDown = (event: KeyboardEvent) => {
    if (event.key === "ArrowRight") next();
    else if (event.key === "ArrowLeft") previous();
    else return;
    event.preventDefault();
  };

  /** A sideways swipe turns the pile; a plain tap or click picks a photo. */
  const releasePhoto = (event: PointerEvent, index: number) => {
    if (swipeStart.current === null) return;
    const distance = event.clientX - swipeStart.current;
    swipeStart.current = null;
    if (distance > SWIPE_PX) previous();
    else if (distance < -SWIPE_PX || index === active) next();
    else bringToTop(index);
  };

  return (
    <section className={`portfolio-section ${styles.section}`} id="achievements" aria-labelledby="achievements-heading">
      <div className={styles.container}>
        <motion.header
          className={styles.header}
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: false, margin: "-40px" }}
          transition={{ duration: 0.45, ease }}
        >
          <span className={styles.eyebrow}>Honors &amp; Recognition</span>
          <h2 id="achievements-heading" className={styles.heading}>Achievements.</h2>
        </motion.header>

        <div
          ref={stage}
          className={styles.stage}
          role="group"
          aria-roledescription="carousel"
          aria-label="Achievements"
          onPointerEnter={(event) => { if (event.pointerType === "mouse") setHovered(true); }}
          onPointerLeave={() => setHovered(false)}
          onFocusCapture={() => setFocused(true)}
          onBlurCapture={() => setFocused(false)}
          onKeyDown={handleKeyDown}
        >
          <div className={styles.copy}>
            {/* Every story shares one grid cell, so the section never changes height. */}
            <div className={styles.stories}>
              {achievements.map((item, index) => (
                <article key={item.id} className={styles.story} data-active={index === active}>
                  <p className={styles.rank} data-gold={item.highlight}>{item.rank}</p>
                  <h3 className={styles.title}>{item.title}</h3>
                  <p className={styles.meta}><span>{item.organization}</span> · {item.fullDate}</p>
                  <Description {...item} />
                  <div className={styles.actions}>
                    {item.projectHref && (
                      <Link href={item.projectHref} className={styles.primary}>
                        Explore {item.projectLabel}
                        <span className="material-symbols-outlined" aria-hidden="true">arrow_forward</span>
                      </Link>
                    )}
                    {item.certificateUrl && (
                      <a href={item.certificateUrl} target="_blank" rel="noopener noreferrer" className={item.projectHref ? styles.secondary : styles.primary}>
                        {item.certificateLabel}
                        <span className="material-symbols-outlined" aria-hidden="true">open_in_new</span>
                      </a>
                    )}
                  </div>
                </article>
              ))}
            </div>

            <div className={styles.controls}>
              <button type="button" onClick={previous} aria-label="Previous achievement">
                <span className="material-symbols-outlined" aria-hidden="true">arrow_back</span>
              </button>
              <p aria-live={playing ? "off" : "polite"}>{active + 1} of {count}</p>
              <button type="button" onClick={next} aria-label="Next achievement">
                <span className="material-symbols-outlined" aria-hidden="true">arrow_forward</span>
              </button>
            </div>
          </div>

          <div className={styles.pile} data-no-stars>
            {achievements.map((item, index) => (
              <motion.div
                key={item.id}
                className={styles.photo}
                data-top={index === active}
                initial={false}
                {...photoAnimation(index, active, move, dealt)}
                onPointerDown={(event) => { if (event.button === 0) swipeStart.current = event.clientX; }}
                onPointerUp={(event) => releasePhoto(event, index)}
                onPointerCancel={() => { swipeStart.current = null; }}
              >
                <div className={styles.picture} data-emblem={item.emblem}>
                  <Image src={item.image} alt={item.imageAlt} fill sizes="(min-width: 1024px) 440px, 72vw" draggable={false} />
                </div>
                <p className={styles.caption}>
                  <span>{item.shortTitle ?? item.title}</span>
                  <em>{item.shortRank}</em>
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
