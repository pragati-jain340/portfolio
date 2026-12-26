export interface Skill {
  name: string;
  /** File in /public/logos/skills. */
  logo: string;
  /** Internships, projects and research where it was used. Leave out when there is nothing to point to. */
  usedIn?: string[];
}

export interface SkillCategory {
  id: string;
  title: string;
  icon: string;
  accent: string;
  skills: Skill[];
}

export const skillCategories: SkillCategory[] = [
  {
    id: "core-ai-ml",
    title: "Core AI / ML",
    icon: "psychology",
    accent: "#0f766e",
    skills: [
      { name: "Python", logo: "python.svg", usedIn: ["Agenda AI", "NewsSure", "Hand Tracking"] },
      { name: "Deep Learning", logo: "deep-learning.svg", usedIn: ["IIT BHU", "DKD-Qwen"] },
      { name: "Transformers", logo: "huggingface.svg", usedIn: ["IIT BHU", "LSS Steganography"] },
      { name: "Machine Learning", logo: "machine-learning.svg", usedIn: ["ISRO Air Quality"] },
      { name: "RAG", logo: "rag.svg", usedIn: ["SourceWorx AI"] },
      { name: "AI Agent Evaluation", logo: "agent-evaluation.svg", usedIn: ["BMW Group"] },
      { name: "Computer Vision", logo: "computer-vision.svg", usedIn: ["MTS AUV", "IIT BHU", "LaGPS"] },
      { name: "Agentic AI", logo: "agentic-ai.svg", usedIn: ["BMW Group", "Agenda AI"] }
    ]
  },
  {
    id: "frameworks-libraries",
    title: "Frameworks / Libraries",
    icon: "code_blocks",
    accent: "#c2410c",
    skills: [
      { name: "PyTorch", logo: "pytorch.svg", usedIn: ["LaGPS"] },
      { name: "TensorFlow", logo: "tensorflow.svg" },
      { name: "OpenCV", logo: "opencv.svg", usedIn: ["Hand Tracking"] },
      { name: "LangChain", logo: "langchain.svg", usedIn: ["BMW Group", "Agenda AI"] },
      { name: "LangGraph", logo: "langgraph.svg", usedIn: ["SourceWorx AI", "Agenda AI"] },
      { name: "MediaPipe", logo: "mediapipe.svg", usedIn: ["Hand Tracking"] },
      { name: "XGBoost", logo: "xgboost.png", usedIn: ["ISRO Air Quality"] },
      { name: "LightGBM", logo: "lightgbm.svg", usedIn: ["ISRO Air Quality"] }
    ]
  },
  {
    id: "web-backend",
    title: "Web & Backend",
    icon: "dns",
    accent: "#7c3aed",
    skills: [
      { name: "Django", logo: "django.svg", usedIn: ["SourceWorx AI", "NewsSure"] },
      { name: "PostgreSQL", logo: "postgresql.svg", usedIn: ["SourceWorx AI"] },
      { name: "Redis", logo: "redis.svg", usedIn: ["SourceWorx AI"] },
      { name: "React", logo: "react.svg", usedIn: ["TheAstroKaur", "this website"] },
      { name: "Next.js", logo: "nextjs.svg", usedIn: ["TheAstroKaur", "this website"] },
      { name: "TypeScript", logo: "typescript.svg", usedIn: ["TheAstroKaur", "this website"] },
      { name: "Tailwind CSS", logo: "tailwindcss.svg", usedIn: ["TheAstroKaur", "this website"] },
      { name: "Supabase", logo: "supabase.svg", usedIn: ["TheAstroKaur"] },
      { name: "Git", logo: "git.svg" }
    ]
  },
  {
    id: "data-visualization",
    title: "Data / Visualization",
    icon: "bar_chart",
    accent: "#2563eb",
    skills: [
      { name: "NumPy", logo: "numpy.svg" },
      { name: "Pandas", logo: "pandas.svg" },
      { name: "Matplotlib", logo: "matplotlib.svg" },
      { name: "Seaborn", logo: "seaborn.svg" }
    ]
  },
  {
    id: "cloud-infrastructure",
    title: "Cloud & Infrastructure",
    icon: "cloud",
    accent: "#be185d",
    skills: [
      { name: "AWS", logo: "amazonwebservices.svg", usedIn: ["BMW Group"] },
      { name: "Terraform", logo: "terraform.svg", usedIn: ["BMW Group"] },
      { name: "OpenTelemetry", logo: "opentelemetry.svg", usedIn: ["BMW Group"] }
    ]
  }
];
