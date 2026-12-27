"use client";

import { useEffect, useId, useLayoutEffect, useRef, useState, type CSSProperties, type KeyboardEvent } from "react";
import type { SkillCategory } from "@/data/skills";
import SkillPills from "./SkillPills";
import styles from "./SkillsExplorer.module.css";

export default function SkillsExplorer({ categories }: { categories: SkillCategory[] }) {
  const filters: SkillCategory[] = [{ id: "all-skills", title: "All skills", icon: "apps", accent: "#434db0", skills: [] }, ...categories];
  // Opens on the first category; "All skills" (0) stays one click away on wide screens.
  const [selected, setSelected] = useState(categories.length > 0 ? 1 : 0);
  const root = useRef<HTMLDivElement>(null);
  const tabList = useRef<HTMLDivElement>(null);
  const highlight = useRef<HTMLSpanElement>(null);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const compactRef = useRef(false);
  const panel = useRef<HTMLDivElement>(null);
  const panelHeight = useRef(0);
  const id = `skills-${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;
  const category = filters[selected] ?? filters[1] ?? filters[0];

  useLayoutEffect(() => {
    const media = window.matchMedia("(max-width: 1023px)");
    const syncViewport = () => {
      compactRef.current = media.matches;
      if (media.matches && filters.length > 1) setSelected((current) => current || 1);
    };
    syncViewport();
    media.addEventListener("change", syncViewport);
    return () => media.removeEventListener("change", syncViewport);
  }, [filters.length]);

  useLayoutEffect(() => {
    const element = tabList.current;
    const indicator = highlight.current;
    if (!element || !indicator) return;
    const positionHighlight = () => {
      const tab = tabs.current[selected];
      if (!tab) return;
      indicator.style.width = `${tab.offsetWidth}px`;
      indicator.style.height = `${tab.offsetHeight}px`;
      indicator.style.transform = `translate3d(${tab.offsetLeft}px, ${tab.offsetTop}px, 0)`;
      indicator.style.opacity = "1";
      element.dataset.highlightReady = "true";
    };
    positionHighlight();
    const observer = new ResizeObserver(positionHighlight);
    observer.observe(element);
    tabs.current.forEach((tab) => { if (tab) observer.observe(tab); });
    return () => observer.disconnect();
  }, [selected]);

  const selectCategory = (next: number) => {
    panelHeight.current = panel.current?.offsetHeight ?? 0;
    setSelected(next);
  };

  // Glides the panel to the height of the new category instead of jumping.
  useLayoutEffect(() => {
    const element = panel.current;
    const from = panelHeight.current;
    panelHeight.current = 0;
    if (!element || !from || from === element.offsetHeight) return;
    element.animate(
      [{ height: `${from}px`, overflow: "clip" }, { height: `${element.offsetHeight}px`, overflow: "clip" }],
      { duration: 320, easing: "cubic-bezier(0.22, 1, 0.36, 1)" }
    );
  }, [selected]);

  useEffect(() => {
    const element = root.current;
    if (!element || !("IntersectionObserver" in window)) return;
    element.dataset.enhanced = "true";
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry) return;
      if (entry.intersectionRatio >= 0.1) {
        element.dataset.visible = "true";
      } else if (!entry.isIntersecting) {
        delete element.dataset.visible;
      }
    }, { threshold: [0, 0.1] });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  const navigateTabs = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    const minIndex = compactRef.current && filters.length > 1 ? 1 : 0;
    const span = filters.length - minIndex;
    let next = index;
    if (event.key === "ArrowRight") next = minIndex + ((index - minIndex + 1) % span);
    else if (event.key === "ArrowLeft") next = minIndex + ((index - minIndex - 1 + span) % span);
    else if (event.key === "Home") next = minIndex;
    else if (event.key === "End") next = filters.length - 1;
    else return;
    event.preventDefault();
    selectCategory(next);
    tabs.current[next]?.focus({ preventScroll: true });
    tabs.current[next]?.scrollIntoView({ block: "nearest", inline: "nearest", behavior: "smooth" });
  };

  return (
    <div ref={root} id={id} className={styles.explorer} style={{ "--accent": category.accent } as CSSProperties}>
      <div ref={tabList} className={styles.tabs} role="tablist" aria-label="Skill categories">
        <span ref={highlight} className={styles.highlight} aria-hidden="true" />
        {filters.map((filter, index) => (
          <button
            key={filter.id}
            ref={(element) => { tabs.current[index] = element; }}
            id={`${id}-tab-${filter.id}`}
            type="button"
            role="tab"
            aria-selected={selected === index}
            aria-controls={`${id}-panel`}
            tabIndex={selected === index ? 0 : -1}
            onClick={() => selectCategory(index)}
            onKeyDown={(event) => navigateTabs(event, index)}
            className={`${styles.tab} ${index === 0 ? styles.allSkillsTab : ""}`}
          >
            <span className="material-symbols-outlined" aria-hidden="true">{filter.icon}</span>
            {filter.title}
          </button>
        ))}
      </div>

      <div
        ref={panel}
        id={`${id}-panel`}
        role="tabpanel"
        aria-labelledby={`${id}-tab-${category.id}`}
        tabIndex={0}
        className={styles.panel}
      >
        {selected === 0 ? (
          <div className={styles.bento}>
            {categories.map((group, groupIndex) => (
              <section
                key={group.id}
                className={styles.groupCard}
                style={{ "--accent": group.accent, "--group-delay": `${groupIndex * 90}ms` } as CSSProperties}
                aria-labelledby={`${id}-group-${group.id}`}
              >
                <SkillPills category={group} headingId={`${id}-group-${group.id}`} hint={groupIndex === 0} />
              </section>
            ))}
          </div>
        ) : (
          <div className={styles.groupCard}>
            <SkillPills key={category.id} category={category} hint />
          </div>
        )}
      </div>
    </div>
  );
}
