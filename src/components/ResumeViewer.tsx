"use client";

import Link from "next/link";
import { motion } from "motion/react";
import styles from "./ResumeViewer.module.css";

const HIGHLIGHTS = [
  {
    label: "Experience",
    value: "AI Engineer Intern · BMW Group (Munich) & SourceWorx AI",
  },
  {
    label: "Research",
    value: "Research Intern · IIT BHU (3D Vision & Segmentation)",
  },
  {
    label: "Paper",
    value: "From Rules to Pixels (LaGPS) · NeurIPS MusIML Workshop",
  },
  {
    label: "Education",
    value: "B.Tech Computer Engineering · AMU (8.817 CGPA)",
  },
];

const MotionLink = motion.create(Link);

export default function ResumeViewer() {
  return (
    <section className={styles.section} aria-labelledby="resume-heading">
      <div className={styles.container}>
        <div className={styles.splitLayout}>
          {/* Left Column: Brief, Actions & Highlights */}
          <motion.aside
            initial={{ opacity: 0, x: -14 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.36, ease: [0.22, 1, 0.36, 1] }}
            className={styles.leftCol}
          >
            <div className={styles.topNav}>
              <MotionLink
                href="/"
                className={styles.backLink}
                whileHover={{ x: -4 }}
                whileTap={{ scale: 0.97 }}
                transition={{ type: "spring", stiffness: 450, damping: 28 }}
              >
                <span className="material-symbols-outlined" aria-hidden="true">
                  arrow_back
                </span>
                <span>Back to Portfolio</span>
              </MotionLink>
              <span className={styles.fileChip}>
                <span className={styles.fileDot} aria-hidden="true" />
                resume.pdf
              </span>
            </div>

            <div className={styles.briefCard}>
              <div>
                <span className={styles.eyebrow}>Pragati Jain · CV</span>
                <h1 id="resume-heading" className={styles.heading}>
                  Resume.
                </h1>
                <p className={styles.subheading}>
                  AI Engineer specializing in Agentic Systems, Computer Vision, and full-stack ML pipelines.
                </p>

                <div className={styles.actions}>
                  <motion.a
                    href="/resume.pdf"
                    download="Pragati_Jain_Resume.pdf"
                    whileHover={{ scale: 1.03, y: -2 }}
                    whileTap={{ scale: 0.97 }}
                    transition={{ type: "spring", stiffness: 460, damping: 24 }}
                    className={styles.primaryBtn}
                  >
                    <span className={`${styles.btnIcon} material-symbols-outlined`} aria-hidden="true">
                      download
                    </span>
                    <span>Download PDF</span>
                  </motion.a>
                  <motion.a
                    href="/resume.pdf"
                    target="_blank"
                    rel="noopener noreferrer"
                    whileHover={{ scale: 1.03, y: -2 }}
                    whileTap={{ scale: 0.97 }}
                    transition={{ type: "spring", stiffness: 460, damping: 24 }}
                    className={styles.secondaryBtn}
                  >
                    <span className={`${styles.btnIcon} material-symbols-outlined`} aria-hidden="true">
                      open_in_new
                    </span>
                    <span>Open in Tab</span>
                  </motion.a>
                </div>

                <dl className={styles.highlights}>
                  {HIGHLIGHTS.map((item) => (
                    <motion.div
                      key={item.label}
                      className={styles.highlightItem}
                      whileHover={{ x: 4 }}
                      transition={{ type: "spring", stiffness: 420, damping: 28 }}
                    >
                      <dt className={styles.highlightLabel}>{item.label}</dt>
                      <dd className={styles.highlightValue}>{item.value}</dd>
                    </motion.div>
                  ))}
                </dl>
              </div>

              <div className={styles.briefFooter}>
                <span className={styles.statusDot} aria-hidden="true" />
                <span>Always synced with latest PDF</span>
              </div>
            </div>
          </motion.aside>

          {/* Right Column: Clean Framed PDF Viewer (No double title bar) */}
          <motion.div
            initial={{ opacity: 0, x: 14 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.4, delay: 0.06, ease: [0.22, 1, 0.36, 1] }}
            className={styles.viewerMat}
          >
            <div className={styles.pdfShell}>
              <div className={styles.desktopFrameWrap}>
                <iframe
                  src="/resume.pdf#view=FitH"
                  title="Pragati Jain Resume PDF"
                  className={styles.pdfFrame}
                />
              </div>

              <div className={styles.mobileFallback}>
                <div className={styles.mobileIcon}>
                  <span className="material-symbols-outlined" aria-hidden="true">
                    description
                  </span>
                </div>
                <h2 className={styles.mobileTitle}>Ready to view or save</h2>
                <p className={styles.mobileText}>
                  Open the PDF in your mobile viewer for pinch-to-zoom, or download a copy directly.
                </p>
                <div className={styles.mobileBtns}>
                  <motion.a
                    href="/resume.pdf"
                    target="_blank"
                    rel="noopener noreferrer"
                    whileHover={{ scale: 1.03, y: -1 }}
                    whileTap={{ scale: 0.97 }}
                    className={styles.primaryBtn}
                  >
                    <span className="material-symbols-outlined" aria-hidden="true">
                      visibility
                    </span>
                    <span>Preview PDF</span>
                  </motion.a>
                  <motion.a
                    href="/resume.pdf"
                    download="Pragati_Jain_Resume.pdf"
                    whileHover={{ scale: 1.03, y: -1 }}
                    whileTap={{ scale: 0.97 }}
                    className={styles.secondaryBtn}
                  >
                    <span className="material-symbols-outlined" aria-hidden="true">
                      download
                    </span>
                    <span>Download</span>
                  </motion.a>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
