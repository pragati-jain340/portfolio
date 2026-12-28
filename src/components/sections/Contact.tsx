"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { motion } from "motion/react";
import { contactInfo } from "@/data/contact";
import PragatiAvatar, { poseSrc, type PragatiPose } from "./PragatiAvatar";
import styles from "./Contact.module.css";

const socials = [
  { name: "GitHub", href: contactInfo.github, icon: "M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z" },
  { name: "LinkedIn", href: contactInfo.linkedin, icon: "M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" },
];

/** What animated Pragati says while each field is being filled in. */
const robotLines: Record<string, string> = {
  name: "Nice to meet you!",
  email: "So I can write back.",
  message: "I'm all ears. Go on!",
  loading: "On its way…",
  success: "Delivered! Thank you.",
  error: "Hmm, try once more?",
};

/** Matching pose for every interaction state in the contact form. */
const contactPoses: Record<string, PragatiPose> = {
  name: "wave",
  email: "notes",
  message: "thinking",
  loading: "plane",
  success: "thumbs-up",
  error: "peek",
};

const ease = [0.22, 1, 0.36, 1] as const;
const HEADING_WORDS = [
  { text: "Let's", accent: false },
  { text: "build", accent: false },
  { text: "something", accent: false },
  { text: "intelligent", accent: true, suffix: "." },
];
const TOTAL_HEADING_CHARS = HEADING_WORDS.reduce((sum, w) => sum + w.text.length + (w.suffix?.length ?? 0), 0);
const HALF_HEADING_CHARS = Math.ceil(TOTAL_HEADING_CHARS / 2);

const reveal = (x: number) => ({
  initial: { opacity: 0, x },
  whileInView: { opacity: 1, x: 0 },
  viewport: { once: false, margin: "-40px" },
  transition: { duration: 0.6, ease },
});

const charState = (index: number) => {
  const fromLeft = index < HALF_HEADING_CHARS;
  const distFromCenter = fromLeft
    ? HALF_HEADING_CHARS - 1 - index
    : index - HALF_HEADING_CHARS;
  const step = Math.min(distFromCenter, 14);
  const startX = (fromLeft ? -1 : 1) * (32 + step * 6);
  return {
    hidden: { opacity: 0, x: startX, y: (index % 2 === 0 ? -1 : 1) * 8 },
    visible: {
      opacity: 1,
      x: 0,
      y: 0,
      transition: { duration: 0.62, delay: 0.05 + (HALF_HEADING_CHARS - step) * 0.02, ease },
    },
  };
};

export default function Contact() {
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [copied, setCopied] = useState(false);
  const [field, setField] = useState("");
  const [headingVisible, setHeadingVisible] = useState(false);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const copyTimer = useRef(0);

  useEffect(() => () => window.clearTimeout(copyTimer.current), []);

  // Preload contact poses so switching expressions while typing feels instant.
  useEffect(() => {
    Object.values(contactPoses).forEach((pose) => {
      const img = new window.Image();
      img.src = poseSrc(pose);
    });
  }, []);

  // Observe the stationary heading so letters flying in from either side always trigger and replay cleanly.
  useEffect(() => {
    const el = headingRef.current;
    if (!el || !("IntersectionObserver" in window)) {
      setHeadingVisible(true);
      return;
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry) return;
        if (entry.intersectionRatio >= 0.2) setHeadingVisible(true);
        else if (!entry.isIntersecting) setHeadingVisible(false);
      },
      { threshold: [0, 0.2] }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  async function handleCopyEmail() {
    try {
      await navigator.clipboard.writeText(contactInfo.email);
      setCopied(true);
      window.clearTimeout(copyTimer.current);
      copyTimer.current = window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard API unavailable; the email link still works.
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatus("loading");
    const form = event.currentTarget;
    try {
      const response = await fetch("https://api.web3forms.com/submit", { method: "POST", body: new FormData(form) });
      setStatus(response.ok ? "success" : "error");
      if (response.ok) form.reset();
    } catch {
      setStatus("error");
    }
  }

  const robotLine = robotLines[status] ?? robotLines[field];
  const avatarPose: PragatiPose = contactPoses[status] ?? contactPoses[field] ?? "wave";

  return (
    <section className={`portfolio-section ${styles.section}`} id="contact" aria-labelledby="contact-heading">
      <div className={styles.container}>
        <motion.div className={styles.intro} {...reveal(-36)}>
          <span className={styles.eyebrow}>Contact</span>
          <h2 ref={headingRef} id="contact-heading" className={styles.heading} aria-label="Let's build something intelligent.">
            {(() => {
              let charIndex = 0;
              return HEADING_WORDS.map(({ text, accent, suffix }) => (
                <span key={text} className={styles.headingWord} aria-hidden="true">
                  {Array.from(text).map((char) => {
                    const idx = charIndex++;
                    const state = charState(idx);
                    return (
                      <motion.span
                        key={`${text}-${idx}`}
                        className={`${styles.headingChar} ${accent ? styles.headingAccent : ""}`}
                        initial={state.hidden}
                        animate={headingVisible ? state.visible : state.hidden}
                      >
                        {char}
                      </motion.span>
                    );
                  })}
                  {suffix &&
                    Array.from(suffix).map((char) => {
                      const idx = charIndex++;
                      const state = charState(idx);
                      return (
                        <motion.span
                          key={`${text}-suffix-${idx}`}
                          className={styles.headingChar}
                          initial={state.hidden}
                          animate={headingVisible ? state.visible : state.hidden}
                        >
                          {char}
                        </motion.span>
                      );
                    })}
                </span>
              ));
            })()}
          </h2>
          <p className={styles.lead}>Open to research collaborations, AI projects, and new opportunities.</p>
          <div className={styles.links}>
            <p className={styles.email}>
              <a href={`mailto:${contactInfo.email}`}>{contactInfo.email}</a>
              <button type="button" onClick={handleCopyEmail} aria-label={copied ? "Email copied" : "Copy email address"}>
                <span className="material-symbols-outlined" aria-hidden="true">{copied ? "check" : "content_copy"}</span>
              </button>
            </p>
            <a
              className={`${styles.social} ${styles.mailMobile}`}
              href={`mailto:${contactInfo.email}`}
              aria-label={`Email ${contactInfo.email}`}
            >
              <span className="material-symbols-outlined" aria-hidden="true">mail</span>
            </a>
            {socials.map((social) => (
              <a key={social.name} className={styles.social} href={social.href} target="_blank" rel="noopener noreferrer" aria-label={social.name}>
                <svg viewBox="0 0 24 24" aria-hidden="true"><path d={social.icon} /></svg>
              </a>
            ))}
          </div>
        </motion.div>

        <motion.div className={styles.desk} {...reveal(36)}>
          <div className={styles.perch} aria-hidden="true">
            {robotLine && <span key={robotLine} className={styles.bubble}>{robotLine}</span>}
            <PragatiAvatar pose={avatarPose} still />
          </div>
          <form
            onSubmit={handleSubmit}
            onFocus={(event) => {
              const { name } = event.target as unknown as HTMLInputElement;
              if (!name) return;
              setField(name);
              if (status !== "loading") setStatus("idle");
            }}
            onBlur={(event) => {
              // Moving between fields must not flash the greeting pose in between.
              if (!event.currentTarget.contains(event.relatedTarget)) setField("");
            }}
            className={styles.form}
          >
            <input type="hidden" name="access_key" value={process.env.NEXT_PUBLIC_WEB3FORMS_KEY ?? ""} />
            <input type="hidden" name="subject" value="New message from your portfolio" />
            <label className={styles.field}>
              Name
              <input name="name" type="text" autoComplete="name" placeholder="Your name" required />
            </label>
            <label className={styles.field}>
              Email
              <input name="email" type="email" autoComplete="email" placeholder="Your email" required />
            </label>
            <label className={`${styles.field} ${styles.message}`}>
              Message
              <textarea name="message" rows={4} placeholder="How can I help you?" required />
            </label>
            <div className={styles.footer}>
              <button type="submit" disabled={status === "loading"}>
                {status === "loading" ? "Sending…" : "Send message"}
                <span className="material-symbols-outlined" aria-hidden="true">arrow_forward</span>
              </button>
              <p role="status" data-status={status}>
                {status === "success" && "Message sent! I'll get back to you soon."}
                {status === "error" && "Something went wrong. Please try again."}
              </p>
            </div>
          </form>
        </motion.div>
      </div>
    </section>
  );
}
