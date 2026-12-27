"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { createLineOfLight, LIGHT_DURATION, LIGHT_REVEAL, type LineOfLight } from "@/lib/line-of-light";
import styles from "./IntroLoader.module.css";

type PlaybackMode = "loading" | "playing" | "paused" | "ended" | "blocked" | "error";
// Portrait screens get the 9:16 cut, everything else the 16:9 one.
const PORTRAIT = "(orientation: portrait)";
// Smallest first; browsers take the first one they can play. AV1 suits most, HEVC suits Apple devices.
const FORMATS = [
  { suffix: "-av1", type: 'video/mp4; codecs="av01.0.08M.10"' },
  { suffix: "-hevc", type: 'video/mp4; codecs="hvc1.1.6.L120.90"' },
  { suffix: "", type: "video/mp4" },
];
// Matches the caption that is part of both videos.
const CAPTION = "Beyond the code. Discover the mind behind it.";

// The film is down to its last stars here, so the exit starts while they are still moving.
const EXIT_BEFORE_END = 0.5;

export default function IntroLoader() {
  const [phase, setPhase] = useState<"active" | "opening" | "exiting" | "done">("active");
  const [exit, setExit] = useState<"light" | "fade">("light");
  const [mode, setMode] = useState<PlaybackMode>("loading");
  const video = useRef<HTMLVideoElement>(null);
  const still = useRef<HTMLImageElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const drawLight = useRef<LineOfLight | null>(null);
  const modeRef = useRef<PlaybackMode>("loading");
  const loadTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const finished = phase === "done";
  const leaving = phase === "opening" || phase === "exiting";

  // "opening" draws the line; "exiting" is when the site shows and starts its own entrance.
  const leave = useCallback(() => setPhase((now) => (now === "active" ? "opening" : now)), []);

  const updateMode = useCallback((next: PlaybackMode) => {
    modeRef.current = next;
    if (next !== "loading" && loadTimer.current) {
      clearTimeout(loadTimer.current);
      loadTimer.current = null;
    }
    setMode(next);
  }, []);

  const showFallback = useCallback((next: "blocked" | "error") => {
    updateMode(next);
    video.current?.pause();
  }, [updateMode]);

  useEffect(() => {
    if (finished) return;
    const media = video.current;
    if (!media) return;
    let disposed = false;
    let attempted = false;
    const start = () => {
      if (disposed || attempted || document.visibilityState !== "visible") return;
      attempted = true;
      if (media.ended) {
        updateMode("ended");
        leave();
        return;
      }
      updateMode("loading");
      media.muted = true;
      media.defaultMuted = true;
      loadTimer.current = setTimeout(() => {
        if (!disposed && modeRef.current === "loading") showFallback("error");
      }, 6000);
      // Native autoplay can begin before hydration; don't reload or restart it.
      void media.play().then(() => {
        if (!disposed) updateMode("playing");
      }).catch(() => {
        if (!disposed) showFallback("blocked");
      });
    };
    const frame = requestAnimationFrame(start);
    document.addEventListener("visibilitychange", start);
    return () => {
      disposed = true;
      cancelAnimationFrame(frame);
      if (loadTimer.current) clearTimeout(loadTimer.current);
      document.removeEventListener("visibilitychange", start);
      modeRef.current = "loading";
      media.pause();
    };
  }, [finished, leave, showFallback, updateMode]);

  useEffect(() => {
    if (finished) return;
    const content = Array.from(document.querySelectorAll<HTMLElement>("body > main, body > nav, body > footer"));
    const previousInert = content.map((element) => element.inert);
    content.forEach((element) => { element.inert = true; });
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") leave();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      content.forEach((element, index) => { element.inert = previousInert[index]; });
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [finished, leave]);

  useEffect(() => {
    // Built up front so compiling it never stutters the exit.
    if (canvas.current) drawLight.current = createLineOfLight(canvas.current);
  }, []);

  useEffect(() => {
    if (phase !== "active" || mode !== "playing") return;
    // A hidden first draw, so the exit does not hitch while the GPU warms up.
    drawLight.current?.(0, 0, video.current);
    let frame = 0;
    const watch = () => {
      const media = video.current;
      if (media && media.duration - media.currentTime <= EXIT_BEFORE_END) leave();
      else frame = requestAnimationFrame(watch);
    };
    frame = requestAnimationFrame(watch);
    return () => cancelAnimationFrame(frame);
  }, [leave, mode, phase]);

  useEffect(() => {
    if (!leaving) return;
    // Never leave the page covered, even if the animation stalls.
    const timer = setTimeout(() => setPhase("done"), LIGHT_DURATION + 1500);
    const draw = drawLight.current;
    let last = 0;
    let elapsed = 0;
    const step = (now: number) => {
      if (!draw) {
        setExit("fade");
        setPhase("exiting");
        return;
      }
      // After a hiccup, carry on from where it was instead of jumping ahead.
      if (last) elapsed += Math.min(now - last, 50);
      last = now;
      const progress = Math.min(elapsed / LIGHT_DURATION, 1);
      draw(progress, elapsed / 1000, still.current ?? video.current);
      if (canvas.current) canvas.current.dataset.on = "true";
      if (progress >= 1) return setPhase("done");
      if (progress >= LIGHT_REVEAL) setPhase((current) => (current === "opening" ? "exiting" : current));
      frame = requestAnimationFrame(step);
    };
    let frame = requestAnimationFrame(step);
    return () => {
      clearTimeout(timer);
      cancelAnimationFrame(frame);
    };
  }, [leaving]);

  if (finished) return null;
  const showStill = mode === "error" || mode === "blocked";

  return (
    <>
      <noscript><style>{"html:has(.intro-loader) { overflow: visible; } .intro-loader { display: none !important; }"}</style></noscript>
      <div
        className={`intro-loader ${styles.shell}`}
        data-phase={phase}
        data-exit={exit}
        data-playing={mode === "playing"}
        role="dialog"
        aria-modal="true"
        aria-labelledby="intro-caption"
        onAnimationEnd={(event) => {
          if (phase === "exiting" && exit === "fade" && event.target === event.currentTarget) setPhase("done");
        }}
      >
        <div className={`intro-loader__sheet ${styles.sheet}`}>
          <p className={styles.brand}>PRAGATI JAIN</p>
          <h1 id="intro-caption" className={styles.accessible}>{CAPTION}</h1>
          <div className={styles.videoFrame} data-still={showStill}>
            <video
              ref={video}
              className={styles.video}
              muted
              autoPlay
              playsInline
              preload="auto"
              disablePictureInPicture
              aria-hidden="true"
              onPlaying={() => updateMode("playing")}
              onPause={() => {
                if (modeRef.current === "playing") updateMode("paused");
              }}
              onEnded={() => {
                updateMode("ended");
                leave();
              }}
              onError={() => showFallback("error")}
            >
              {FORMATS.map(({ suffix, type }) => (
                <source key={`mobile${suffix}`} src={`/intro-mobile${suffix}.mp4`} type={type} media={PORTRAIT} />
              ))}
              {FORMATS.map(({ suffix, type }) => (
                <source key={`desktop${suffix}`} src={`/intro-desktop${suffix}.mp4`} type={type} />
              ))}
            </video>
            {showStill && (
              <picture>
                <source srcSet="/intro-mobile-still.webp" media={PORTRAIT} />
                <img ref={still} src="/intro-desktop-still.webp" alt="" className={styles.still} />
              </picture>
            )}
          </div>
          <div className={styles.footer}>
            <button type="button" className={`intro-loader__skip ${styles.enter}`} onClick={leave}>
              {showStill || mode === "ended" ? "Explore portfolio" : "Skip intro"}
            </button>
          </div>
        </div>
        <canvas ref={canvas} className={styles.light} aria-hidden="true" />
      </div>
    </>
  );
}
