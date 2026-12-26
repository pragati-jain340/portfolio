"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import styles from "./IntroLoader.module.css";

type PlaybackMode = "loading" | "playing" | "paused" | "ended" | "blocked" | "error";
// Portrait screens get the 9:16 cut, everything else the 16:9 one.
const PORTRAIT = "(orientation: portrait)";
// Matches the caption that is part of both videos.
const CAPTION = "Beyond the code. Discover the mind behind it.";

export default function IntroLoader() {
  const [phase, setPhase] = useState<"active" | "exiting" | "done">("active");
  const [mode, setMode] = useState<PlaybackMode>("loading");
  const video = useRef<HTMLVideoElement>(null);
  const modeRef = useRef<PlaybackMode>("loading");
  const loadTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const finished = phase === "done";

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
        setPhase("exiting");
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
  }, [finished, showFallback, updateMode]);

  useEffect(() => {
    if (finished) return;
    const content = Array.from(document.querySelectorAll<HTMLElement>("body > main, body > nav, body > footer"));
    const previousInert = content.map((element) => element.inert);
    content.forEach((element) => { element.inert = true; });
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setPhase("exiting");
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      content.forEach((element, index) => { element.inert = previousInert[index]; });
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [finished]);

  useEffect(() => {
    if (phase !== "exiting") return;
    video.current?.pause();
    // Preserve the curtain's existing animation and safety net.
    const timer = setTimeout(() => setPhase("done"), 2600);
    return () => clearTimeout(timer);
  }, [phase]);

  if (finished) return null;
  const showStill = mode === "error" || mode === "blocked";

  return (
    <>
      <noscript><style>{"html:has(.intro-loader) { overflow: visible; } .intro-loader { display: none !important; }"}</style></noscript>
      <div
        className={`intro-loader ${styles.shell}`}
        data-phase={phase}
        data-playing={mode === "playing"}
        role="dialog"
        aria-modal="true"
        aria-labelledby="intro-caption"
        onAnimationEnd={(event) => {
          if (phase === "exiting" && event.target === event.currentTarget) setPhase("done");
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
                setPhase("exiting");
              }}
              onError={() => showFallback("error")}
            >
              <source src="/intro-mobile.mp4" type="video/mp4" media={PORTRAIT} />
              <source src="/intro-desktop.mp4" type="video/mp4" />
            </video>
            {showStill && (
              <picture>
                <source srcSet="/intro-mobile-still.webp" media={PORTRAIT} />
                <img src="/intro-desktop-still.webp" alt="" className={styles.still} />
              </picture>
            )}
          </div>
          <div className={styles.footer}>
            <button type="button" className={`intro-loader__skip ${styles.enter}`} onClick={() => setPhase("exiting")}>
              {showStill || mode === "ended" ? "Explore portfolio" : "Skip intro"}
            </button>
          </div>
        </div>
      </div>
    </>
  );
}
