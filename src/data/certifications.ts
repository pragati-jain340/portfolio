export interface Certification {
  id: string;
  title: string;
  /** Label for the compact buttons on phones and tablets. */
  shortTitle: string;
  issuer: string;
  logo: string;
  category: string;
  accent: string;
  /** Date first, then results, exactly as printed on the certificate. */
  facts: string[];
  skills: string[];
  /** File name in /public/certificates, with a "-small" version for the card. */
  image: string;
  imageWidth: number;
  imageHeight: number;
  certificateUrl: string;
}

export const certificationsData: Certification[] = [
  {
    id: "iit-kanpur-ml",
    title: "Machine Learning",
    shortTitle: "ML",
    issuer: "IIT Kanpur",
    logo: "/logos/iit-kanpur.webp",
    category: "AI & Machine Learning",
    accent: "#434db0",
    facts: ["Dec 2024 – Feb 2025"],
    skills: ["Supervised Learning", "Model Evaluation", "Feature Engineering"],
    image: "machine-learning",
    imageWidth: 1300,
    imageHeight: 973,
    certificateUrl: "https://drive.google.com/file/d/1oJgVjxAzUHvqTuCAgloXrp3HUhZZ42YF/view?usp=sharing",
  },
  {
    id: "nptel-cloud-computing",
    title: "Cloud Computing",
    shortTitle: "Cloud",
    issuer: "NPTEL",
    logo: "/logos/nptel.webp",
    category: "Cloud & Infrastructure",
    accent: "#b91c1c",
    facts: ["Jul – Oct 2026", "94% score", "Top 1%"],
    skills: ["Distributed Systems", "Virtualization", "Cloud Architecture"],
    image: "cloud-computing",
    imageWidth: 1300,
    imageHeight: 849,
    certificateUrl: "https://drive.google.com/file/d/1s9mFKeqwWsSTiA4oZMG7sCxjBMM0NMyi/view?usp=sharing",
  },
  {
    id: "opencv-bootcamp",
    title: "OpenCV Certification",
    shortTitle: "OpenCV",
    issuer: "Udemy",
    logo: "/logos/udemy.webp",
    category: "Computer Vision",
    accent: "#7c3aed",
    facts: ["Dec 2024", "14 hours"],
    skills: ["Image Processing", "Feature Detection", "Computer Vision"],
    image: "computer-vision",
    imageWidth: 1300,
    imageHeight: 951,
    certificateUrl: "https://drive.google.com/file/d/1FYFGy69zntEVyxBpe1qgQ4m2KOn70U5W/view?usp=sharing",
  },
  {
    id: "iit-kanpur-excel",
    title: "Microsoft Excel",
    shortTitle: "Excel",
    issuer: "IIT Kanpur",
    logo: "/logos/iit-kanpur.webp",
    category: "Data & Analytics",
    accent: "#15803d",
    facts: ["Mar 2025"],
    skills: ["Data Analysis", "Formulas & Modeling", "Visualization"],
    image: "excel",
    imageWidth: 1300,
    imageHeight: 975,
    certificateUrl: "https://drive.google.com/file/d/1zgnu1Osf-NWVcxjmVQ_De123dduPKxX3/view?usp=sharing",
  },
];
