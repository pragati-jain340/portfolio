"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent } from "react";
import { AnimatePresence, motion, useInView } from "motion/react";
import { certificationsData as certificates } from "@/data/certifications";
import styles from "./Certifications.module.css";

const AUTO_CYCLE_MS = 5500;
const ease = [0.22, 1, 0.36, 1] as const;

export default function Certifications() {
  const [active, setActive] = useState(0);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [open, setOpen] = useState(false);
  const vault = useRef<HTMLDivElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const inView = useInView(vault, { amount: 0.3 });
  const cert = certificates[active] ?? certificates[0];
  const playing = inView && !hovered && !focused && !open;

  useEffect(() => {
    if (!playing) return;
    const timer = window.setTimeout(() => setActive((current) => (current + 1) % certificates.length), AUTO_CYCLE_MS);
    return () => window.clearTimeout(timer);
  }, [active, playing]);

  const showCertificate = () => {
    setOpen(true);
    dialog.current?.showModal();
  };

  const navigate = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    let next = index;
    if (event.key === "ArrowDown" || event.key === "ArrowRight") next = (index + 1) % certificates.length;
    else if (event.key === "ArrowUp" || event.key === "ArrowLeft") next = (index - 1 + certificates.length) % certificates.length;
    else return;
    event.preventDefault();
    setActive(next);
    tabs.current[next]?.focus({ preventScroll: true });
  };

  return (
    <section
      className={`portfolio-section ${styles.section}`}
      id="certifications"
      aria-labelledby="certifications-heading"
      style={{ "--accent": cert.accent } as CSSProperties}
    >
      <div className={styles.container}>
        <motion.header
          className={styles.header}
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: false, margin: "-40px" }}
          transition={{ duration: 0.45, ease }}
        >
          <span className={styles.eyebrow}>Credentials &amp; Learning</span>
          <h2 id="certifications-heading" className={styles.heading}>Certifications.</h2>
        </motion.header>

        <motion.div
          ref={vault}
          className={styles.vault}
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: false, margin: "-40px" }}
          transition={{ duration: 0.5, ease }}
          onPointerEnter={(event) => { if (event.pointerType === "mouse") setHovered(true); }}
          onPointerLeave={() => setHovered(false)}
          onFocusCapture={() => setFocused(true)}
          onBlurCapture={() => setFocused(false)}
        >
          <div className={styles.card} id="certificate-panel" role="tabpanel" aria-labelledby={`certificate-tab-${cert.id}`}>
            <span className={styles.pattern} aria-hidden="true" />
            <span className={styles.shimmer} aria-hidden="true" />
            <AnimatePresence mode="popLayout" initial={false}>
              <motion.div
                key={cert.id}
                className={styles.content}
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -14 }}
                transition={{ duration: 0.36, ease }}
              >
                <div className={styles.intro}>
                  <p className={styles.issuer}>
                    <span className={styles.logo}><Image src={cert.logo} alt="" width={36} height={36} /></span>
                    {cert.issuer}
                  </p>
                  <h3 className={styles.title}>{cert.title}</h3>
                </div>

                <ul className={styles.skills} aria-label="Skills covered">
                  {cert.skills.map((skill) => <li key={skill}>{skill}</li>)}
                </ul>

                <button type="button" className={styles.preview} onClick={showCertificate} aria-label={`View the ${cert.title} certificate larger`}>
                  <Image src={`/certificates/${cert.image}-small.webp`} alt="" width={cert.imageWidth} height={cert.imageHeight} />
                  <span className={styles.zoom} aria-hidden="true">
                    <span className="material-symbols-outlined">zoom_in</span>
                  </span>
                </button>

                <div className={styles.footer}>
                  <p className={styles.facts}>
                    {cert.facts.map((fact, index) => <span key={fact} data-result={index > 0}>{fact}</span>)}
                  </p>
                  <button type="button" className={styles.openButton} onClick={showCertificate}>View certificate</button>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>

          <div className={styles.list} role="tablist" aria-label="Select a certification">
            {certificates.map((item, index) => {
              const selected = index === active;
              return (
                <button
                  key={item.id}
                  ref={(element) => { tabs.current[index] = element; }}
                  id={`certificate-tab-${item.id}`}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  aria-controls="certificate-panel"
                  aria-label={`${item.title}, ${item.issuer}`}
                  tabIndex={selected ? 0 : -1}
                  className={styles.item}
                  style={{ "--accent": item.accent } as CSSProperties}
                  onClick={() => setActive(index)}
                  onKeyDown={(event) => navigate(event, index)}
                >
                  {selected && playing && (
                    <span className={styles.progress} style={{ animationDuration: `${AUTO_CYCLE_MS}ms` }} aria-hidden="true" />
                  )}
                  <span className={styles.itemLogo}><Image src={item.logo} alt="" width={36} height={36} /></span>
                  <span className={styles.itemText}>
                    <span className={styles.itemTitle}>{item.title}</span>
                    <span className={styles.itemIssuer}>{item.issuer} · {item.category}</span>
                  </span>
                  <span className={styles.itemShort}>{item.shortTitle}</span>
                </button>
              );
            })}
          </div>
        </motion.div>
      </div>

      <dialog
        ref={dialog}
        className={styles.dialog}
        aria-label={`${cert.title} certificate`}
        onClose={() => setOpen(false)}
        onClick={(event) => { if (event.target === event.currentTarget) event.currentTarget.close(); }}
      >
        {open && (
          <div className={styles.dialogBody}>
            <div className={styles.dialogBar}>
              <p>{cert.title} <span>{cert.issuer}</span></p>
              <a href={cert.certificateUrl} target="_blank" rel="noopener noreferrer">
                Open original
                <span className="material-symbols-outlined" aria-hidden="true">open_in_new</span>
              </a>
              <button type="button" onClick={() => dialog.current?.close()} aria-label="Close certificate">
                <span className="material-symbols-outlined" aria-hidden="true">close</span>
              </button>
            </div>
            <Image
              src={`/certificates/${cert.image}.webp`}
              alt={`${cert.title} certificate from ${cert.issuer}`}
              width={cert.imageWidth}
              height={cert.imageHeight}
            />
          </div>
        )}
      </dialog>
    </section>
  );
}
