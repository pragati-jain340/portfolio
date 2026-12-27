"use client";

import { useEffect, useId, useRef, useState, type CSSProperties } from "react";
import Image from "next/image";
import type { Experience } from "@/data/experience";
import styles from "./ExperienceTimeline.module.css";
import TimelineRobot from "./TimelineRobot";

/** Share of the gap between two cards where the line keeps the first card's colour before blending. */
const COLOR_HOLD = 0.4;

const accentStyle = (accent: string) => ({ "--card-accent": accent }) as CSSProperties;

function renderDescription(text: string) {
  return text.split(/(\*\*.*?\*\*)/g).map((part, index) =>
    part.startsWith("**") && part.endsWith("**")
      ? <strong key={index}>{part.slice(2, -2)}</strong>
      : <span key={index}>{part}</span>,
  );
}

export default function ExperienceTimeline({ experiences }: { experiences: Experience[] }) {
  const timeline = useRef<HTMLDivElement>(null);
  const route = useRef<SVGPathElement>(null);
  const head = useRef<SVGCircleElement>(null);
  const gradient = useRef<SVGLinearGradientElement>(null);
  const gradientId = `timeline-${useId().replace(/:/g, "")}`;
  const [expandedIds, setExpandedIds] = useState<Record<string, boolean>>({});
  const [currentIndex, setCurrentIndex] = useState(-1);

  const toggleExpanded = (id: string) => {
    setExpandedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  useEffect(() => {
    const element = timeline.current;
    if (!element) return;
    const rows = Array.from(element.querySelectorAll<HTMLElement>("[data-timeline-entry]"));
    const path = route.current;
    const tip = head.current;
    if (!path || !tip) return;
    let frame = 0;
    let stops: { y: number; start: number }[] = [];
    let totalLength = 0;
    let targetDistance = 0;
    let displayedDistance = 0;
    let previousTime = 0;
    let visible = false;
    let displayedCurrent = -2;

    const animate = (time: number) => {
      const elapsed = previousTime ? Math.min(64, time - previousTime) : 1000 / 60;
      previousTime = time;
      // Time-based damping keeps wheel steps smooth at any display refresh rate.
      displayedDistance += (targetDistance - displayedDistance) * (1 - Math.exp(-elapsed / 120));
      const settled = Math.abs(targetDistance - displayedDistance) < 0.1;
      if (settled) displayedDistance = targetDistance;
      path.style.strokeDashoffset = String(totalLength - displayedDistance);
      const point = path.getPointAtLength(displayedDistance);
      tip.setAttribute("cx", String(point.x));
      tip.setAttribute("cy", String(point.y));
      tip.style.opacity = visible ? "1" : "0";

      const current = visible ? stops.findLastIndex((stop) => displayedDistance >= stop.start) : -1;
      if (current !== displayedCurrent) {
        rows.forEach((row, index) => {
          row.dataset.active = String(index <= current);
          row.dataset.current = String(index === current);
          if (index === current) row.setAttribute("aria-current", "step");
          else row.removeAttribute("aria-current");
        });
        displayedCurrent = current;
        setCurrentIndex(current);
      }
      element.dataset.enhanced = "true";
      frame = settled ? 0 : requestAnimationFrame(animate);
    };

    const scheduleUpdate = () => {
      const cursor = window.innerHeight * 0.68 - element.getBoundingClientRect().top;
      const current = stops.findLastIndex((stop) => cursor >= stop.y);
      targetDistance = Math.max(0, Math.min(totalLength, cursor - (stops[0]?.y ?? 0)));
      visible = current >= 0;
      if (!frame) {
        previousTime = 0;
        frame = requestAnimationFrame(animate);
      }
    };
    const measure = () => {
      const measuredStops: typeof stops = [];
      let center = 0;
      rows.forEach((row) => {
        const dot = row.querySelector<HTMLElement>("[data-timeline-point]");
        if (!dot) return;
        center = row.offsetLeft + dot.offsetLeft + dot.offsetWidth / 2;
        const y = row.offsetTop + dot.offsetTop + dot.offsetHeight / 2;
        measuredStops.push({
          y,
          start: 0,
        });
      });
      const firstY = measuredStops[0]?.y ?? 0;
      const lastY = measuredStops.at(-1)?.y ?? firstY;
      measuredStops.forEach((stop) => { stop.start = stop.y - firstY; });
      stops = measuredStops;
      path.setAttribute("d", `M ${center} ${firstY} V ${lastY}`);
      totalLength = Math.max(0, lastY - firstY);
      // Each card has two colour stops: one at its point, one where the blend to the next card begins.
      gradient.current?.setAttribute("y1", String(firstY));
      gradient.current?.setAttribute("y2", String(lastY));
      gradient.current?.querySelectorAll("stop").forEach((stop, index) => {
        const start = measuredStops[Math.floor(index / 2)]?.start ?? totalLength;
        const next = measuredStops[Math.floor(index / 2) + 1]?.start ?? totalLength;
        const position = index % 2 ? start + (next - start) * COLOR_HOLD : start;
        stop.setAttribute("offset", String(totalLength ? position / totalLength : 0));
      });
      displayedDistance = Math.min(displayedDistance, totalLength);
      path.style.strokeDasharray = String(totalLength);
      element.style.setProperty("--timeline-length", `${totalLength}px`);
      // Refresh the selected role after the timeline layout changes.
      displayedCurrent = -2;
      scheduleUpdate();
    };

    const observer = new ResizeObserver(measure);
    observer.observe(element);
    window.addEventListener("scroll", scheduleUpdate, { passive: true });
    window.addEventListener("resize", measure);
    measure();
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener("scroll", scheduleUpdate);
      window.removeEventListener("resize", measure);
    };
  }, []);

  return (
    <div ref={timeline} className={styles.timeline}>
      <div className={styles.track} aria-hidden="true" />
      <svg className={styles.snake} width="100%" height="100%" aria-hidden="true">
        <defs>
          <linearGradient ref={gradient} id={gradientId} gradientUnits="userSpaceOnUse" x1="0" x2="0">
            {experiences.flatMap(({ id, accent }) => [
              <stop key={`${id}-point`} className={styles.lineColor} style={accentStyle(accent)} />,
              <stop key={`${id}-blend`} className={styles.lineColor} style={accentStyle(accent)} />,
            ])}
          </linearGradient>
        </defs>
        <path ref={route} className={styles.route} stroke={`url(#${gradientId})`} />
        <circle ref={head} className={styles.head} r="4" fill={`url(#${gradientId})`} />
      </svg>
      <ol className={styles.entries}>
        {experiences.map((experience, index) => {
          const isExpanded = Boolean(expandedIds[experience.id]);
          const extraCount = Math.max(0, experience.description.length - 1);
          return (
            <li key={experience.id} className={styles.entry} style={accentStyle(experience.accent)} data-timeline-entry>
              <span className={styles.point} data-timeline-point aria-hidden="true" />
              <div className={styles.cardShell}>
                <div className={styles.robotPosition}>
                  <TimelineRobot
                    lines={experience.robotLines}
                    company={experience.company}
                    active={index === currentIndex}
                    pose={experience.pose}
                  />
                </div>
                <article className={styles.card} data-expanded={isExpanded}>
                  <div className={styles.cardTop}>
                    <span className={experience.logo ? styles.companyLogo : styles.icon} data-logo-style={experience.logoStyle}>
                      {experience.logo ? (
                        <Image src={experience.logo} alt={`${experience.company} logo`} width={48} height={48} className={styles.logoImage} />
                      ) : (
                        <span className="material-symbols-outlined" aria-hidden="true">work</span>
                      )}
                    </span>
                    <span className={styles.period}>{experience.period}</span>
                  </div>
                  <h4 className={styles.role}>{experience.role}</h4>
                  <p className={styles.company}>{experience.company}</p>
                  {experience.description.length > 0 && (
                    <>
                      <ul className={styles.description} id={`exp-desc-${experience.id}`}>
                        {experience.description.map((description, item) => (
                          <li key={item} data-extra={item > 0 ? "true" : undefined}>
                            {renderDescription(description)}
                          </li>
                        ))}
                      </ul>
                      {extraCount > 0 && (
                        <button
                          type="button"
                          className={styles.expandButton}
                          aria-expanded={isExpanded}
                          aria-controls={`exp-desc-${experience.id}`}
                          onClick={() => toggleExpanded(experience.id)}
                        >
                          <span>{isExpanded ? "Show less" : `Read more (+${extraCount})`}</span>
                          <svg
                            className={styles.expandChevron}
                            width="14"
                            height="14"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2.4"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            aria-hidden="true"
                          >
                            <polyline points="6 9 12 15 18 9" />
                          </svg>
                        </button>
                      )}
                    </>
                  )}
                  {experience.certificateUrl && (
                    <div className={styles.cardFooter}>
                      <a
                        href={experience.certificateUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={styles.certificateLink}
                        aria-label={`View certificate for ${experience.role} at ${experience.company}`}
                      >
                        <span className="material-symbols-outlined" aria-hidden="true">workspace_premium</span>
                        <span>View Certificate</span>
                        <span className="material-symbols-outlined" aria-hidden="true">open_in_new</span>
                      </a>
                    </div>
                  )}
                </article>
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
