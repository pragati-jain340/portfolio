import type { PragatiPose } from "@/components/sections/PragatiAvatar";

export interface Experience {
  id: string;
  role: string;
  company: string;
  logo?: string;
  logoStyle?: "roundel" | "wordmark";
  period: string;
  /** Colour of the card's top edge and date badge. */
  accent: string;
  description: string[];
  certificateUrl?: string;
  /** How Pragati leans on this card. */
  pose: PragatiPose;
  /** What animated Pragati says here: a new line on each hover, click or tap. */
  robotLines: string[];
}

export const experiences: Experience[] = [
  {
    id: "ai-engineer-intern-bmw-group",
    role: "AI Engineer Intern",
    company: "BMW Group (Munich)",
    logo: "/logos/bmw.webp",
    logoStyle: "roundel",
    period: "Jun 2026 – Sept 2026",
    accent: "#1c69d4",
    pose: "laptop",
    robotLines: [
      "3 AI agent frameworks, 1 fair test. Guess who built the referee? 🏁",
      "The agents here had a flight recorder: every step, delay and failure got traced. ✈️",
      "Plot twist: I won a BMW Group hackathon six months before this internship. 🏆"
    ],
    description: [
      "Built an evaluation pipeline comparing AWS-managed agent harness, OpenAI Agents SDK and LangChain Deep Agents.",
      "Integrated Agent Skills and used OpenTelemetry to analyze agent execution, tool interactions, latency and failures.",
      "Used AWS, Terraform and AWS CDK to provision infrastructure and create reproducible AI agent environments."
    ],
    certificateUrl: "https://drive.google.com/file/d/1ZA5zcJEkaVZm9Hc_Nz8Vh1U7OmvTr6GB/view?usp=sharing"
  },
  {
    id: "research-intern-iit-bhu",
    role: "Research Intern",
    company: "IIT BHU",
    logo: "/logos/iit-bhu.png",
    period: "Dec 2025 – Apr 2026",
    accent: "#8f2744",
    pose: "notes",
    robotLines: [
      "How do you turn a flat animal photo into a 3D body? That was the puzzle here. 🦊",
      "Also on the desk: teaching AI to spot landslides from space. 🛰️",
      "Satellites see light that our eyes can't. The landslide models learned from it. 🌈"
    ],
    description: [
      "Researched animal 3D reconstruction using SMAL + SDFit, diffusion models and ControlNet conditioning. Worked on pose alignment, mesh fitting stability and reconstruction quality.",
      "Worked on satellite-based landslide detection using multi-spectral imagery with YOLO, UNet and Transformer segmentation models."
    ]
  },
  {
    id: "ai-intern-sourceworx",
    role: "AI Intern",
    company: "SourceWorx AI",
    logo: "/logos/sourceworx-ai.png",
    logoStyle: "wordmark",
    period: "Nov 2025 – Apr 2026",
    accent: "#0d9488",
    pose: "peek",
    robotLines: [
      "Meet a bot that joins your meeting, then turns the talk into user stories and code. 🤯",
      "Trending news goes in, a ready-made infographic comes out. 📰",
      "Meeting over? The pipeline keeps working quietly in the background. 🌙"
    ],
    description: [
      "Developed a RAG-based pipeline where an AI meeting bot joins meetings, generates transcripts, and converts transcripts and BRDs into structured user stories, implementation code, and system design artifacts.",
      "Implemented asynchronous background processing using Redis queues and APScheduler with observability for monitoring pipeline execution.",
      "Built an AI-powered infographic generator that creates visual posts for companies based on trending news topics.",
      "Contributed to backend APIs using Django and PostgreSQL."
    ],
    certificateUrl: "https://drive.google.com/file/d/17UKEnCzEtBUqQiFrJjlAo0AQe0K7E7ZK/view?usp=sharing"
  },
  {
    id: "computer-team-mts-auv",
    role: "Computer Team Member",
    company: "MTS AUV",
    logo: "/logos/mts-auv.png",
    period: "Aug 2024 – Dec 2026",
    accent: "#0e87b5",
    pose: "drone",
    robotLines: [
      "GPS doesn't work underwater. So how does a robot know where it is? It looks! 🌊",
      "No GPS, no problem — I worked on giving our underwater bot its eyesight. 🤿"
    ],
    description: [
      "Worked on computer vision modules for underwater autonomous vehicles including PnP localization and feature tracking."
    ]
  }
];
