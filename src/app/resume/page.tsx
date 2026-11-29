import type { Metadata } from "next";
import ResumeViewer from "@/components/ResumeViewer";

export const metadata: Metadata = {
  title: "Resume | Pragati Jain",
  description:
    "View or download Pragati Jain's resume — AI Engineer specializing in Agentic Systems, Computer Vision, and full-stack ML pipelines.",
};

export default function ResumePage() {
  return (
    <main className="min-h-screen">
      <ResumeViewer />
    </main>
  );
}
