import Link from "next/link";
import { experiences } from "@/data/experience";
import { education } from "@/data/education";
import { skillCategories } from "@/data/skills";
import ExperienceTimeline from "./ExperienceTimeline";
import EducationCards from "./EducationCards";
import SkillsExplorer from "./SkillsExplorer";

export default function Resume() {
  return (
    <>
      <section className="portfolio-section space-y-10 md:space-y-16" id="experience">
        <div className="text-center space-y-2 md:space-y-4">
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-black">Professional Journey</h2>
          <p className="text-sm sm:text-base text-text-light-secondary dark:text-text-dark-secondary">
            My work experience, education, and technical skills.
          </p>
          <div className="pt-1 flex flex-wrap items-center justify-center gap-2.5">
            <Link
              href="/resume"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs sm:text-sm font-semibold border border-teal-600/30 dark:border-teal-400/30 bg-teal-500/10 text-teal-800 dark:text-teal-300 hover:bg-teal-500/20 transition-colors"
            >
              <span className="material-symbols-outlined text-[16px]" aria-hidden="true">description</span>
              <span>View Resume</span>
            </Link>
            <a
              href="/resume.pdf"
              download="Pragati_Jain_Resume.pdf"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs sm:text-sm font-semibold bg-teal-600 hover:bg-teal-700 text-white dark:bg-teal-400 dark:text-slate-950 dark:hover:bg-teal-300 transition-colors shadow-sm"
            >
              <span className="material-symbols-outlined text-[16px]" aria-hidden="true">download</span>
              <span>Download PDF</span>
            </a>
          </div>
        </div>

        <div className="space-y-10 sm:space-y-12 lg:space-y-14">
          {/* Work Experience */}
          <div className="glass-card p-3.5 sm:p-8 md:p-12 rounded-2xl sm:rounded-3xl">
            <div className="flex items-center gap-3 sm:gap-4 mb-10 sm:mb-10">
              <span className="material-symbols-outlined text-primary text-2xl sm:text-4xl">work</span>
              <h3 className="text-xl sm:text-3xl font-bold">Work Experience</h3>
            </div>
            <ExperienceTimeline experiences={experiences} />
          </div>

          {/* Education */}
          <div className="glass-card p-3.5 sm:p-8 md:p-12 rounded-2xl sm:rounded-3xl">
            <div className="flex items-center gap-3 sm:gap-4 mb-5 sm:mb-8">
              <span className="material-symbols-outlined text-primary text-2xl sm:text-4xl">school</span>
              <h3 className="text-xl sm:text-3xl font-bold">Education</h3>
            </div>
            <EducationCards education={education} />
          </div>

          {/* Skills */}
          <section className="glass-card rounded-2xl sm:rounded-3xl px-4 py-5 sm:px-8 md:px-12 md:py-8" id="skills" aria-labelledby="skills-title">
            <div className="mb-4 sm:mb-5 flex items-center gap-3 sm:gap-4">
              <span className="material-symbols-outlined text-primary text-2xl sm:text-3xl" aria-hidden="true">military_tech</span>
              <h3 id="skills-title" className="text-xl sm:text-2xl md:text-3xl font-bold">Skills &amp; Expertise</h3>
            </div>
            <SkillsExplorer categories={skillCategories} />
          </section>
        </div>
      </section>
    </>
  );
}
