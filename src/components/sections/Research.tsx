"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import Image from "next/image";
import { researchData } from "@/data/research";
import { followPointer, revealOnScroll } from "@/lib/card-motion";
import styles from "./Research.module.css";

export default function Research() {
  const entries = useRef<HTMLDivElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => revealOnScroll(entries.current, 0.2), []);

  const handleScroll = () => {
    const el = entries.current;
    if (!el || !el.firstElementChild) return;
    const step = (el.firstElementChild as HTMLElement).offsetWidth + 12;
    const next = Math.round(el.scrollLeft / step);
    setActiveIndex(Math.max(0, Math.min(researchData.length - 1, next)));
  };

  const scrollToCard = (index: number) => {
    const el = entries.current;
    const target = el?.children[index] as HTMLElement | undefined;
    if (!el || !target) return;
    el.scrollTo({ left: target.offsetLeft - el.offsetLeft, behavior: "smooth" });
    setActiveIndex(index);
  };

  return (
    <section className={`portfolio-section ${styles.section}`} id="research" aria-labelledby="research-title">
      <h2 id="research-title" className={styles.title}>Research &amp; Publications</h2>

      <div ref={entries} className={styles.entries} onScroll={handleScroll}>
        {researchData.map((item, index) => (
          <div
            key={item.id}
            className={styles.item}
            style={{ "--reveal-delay": `${index * 140}ms`, "--accent": item.accent } as CSSProperties}
          >
            <article className={styles.card} onPointerMove={followPointer} aria-labelledby={`research-${item.id}`}>
              {item.illustration && (
                <a
                  className={styles.illustration}
                  href={item.illustration.src}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`Open full-size illustration for ${item.title} (opens in a new tab)`}
                >
                  <Image
                    src={item.illustration.src}
                    alt={item.illustration.alt}
                    width={1600}
                    height={900}
                    sizes="(min-width: 760px) 50vw, 100vw"
                  />
                </a>
              )}

              <div className={styles.content}>
                <p className={styles.metadata}>
                  <span className={styles.institution}>{item.institution}</span>
                  <span>{item.period}</span>
                </p>
                <h3 id={`research-${item.id}`} className={styles.heading}>{item.title}</h3>
                <div className={styles.body}>
                  {item.description.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
                </div>
                {(item.results || item.link) && (
                  <div className={styles.details}>
                    {item.results && (
                      <ul className={styles.results} aria-label="LaGPS benchmark results">
                        {item.results.map(({ value, label }) => (
                          <li key={label}><strong>{value}</strong> <span>{label}</span></li>
                        ))}
                      </ul>
                    )}
                    {item.link && (
                      <a href={item.link} target="_blank" rel="noopener noreferrer" className={styles.paperLink}>
                        {item.linkLabel || "View Paper"}
                        <span className="material-symbols-outlined" aria-hidden="true">arrow_outward</span>
                      </a>
                    )}
                  </div>
                )}
              </div>
            </article>
          </div>
        ))}
      </div>

      {researchData.length > 1 && (
        <div className={styles.dots} role="tablist" aria-label="Research cards">
          {researchData.map((item, index) => (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={activeIndex === index}
              aria-label={`Show ${item.title}`}
              className={styles.dot}
              data-active={activeIndex === index}
              onClick={() => scrollToCard(index)}
            />
          ))}
        </div>
      )}
    </section>
  );
}
