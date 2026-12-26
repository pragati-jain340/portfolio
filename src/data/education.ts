export interface Education {
  id: string;
  institution: string;
  logo: string;
  /** Tint of the card. */
  accent: string;
  current?: boolean;
  qualifications: { title: string; period: string; score: string }[];
}

export const education: Education[] = [
  {
    id: "amu",
    institution: "Aligarh Muslim University",
    logo: "/logos/amu.png",
    accent: "#15803d",
    current: true,
    qualifications: [
      { title: "B.Tech Computer Engineering", period: "2023 – 2027", score: "CGPA 8.817 / 10" }
    ]
  },
  {
    id: "three-dots",
    institution: "Three Dots Sewamarg Public School",
    logo: "/logos/three-dots-school.png",
    accent: "#4f46b8",
    qualifications: [
      { title: "Senior Secondary (Class XII)", period: "2021 – 2022", score: "93.4%" },
      { title: "Secondary (Class X)", period: "2019 – 2020", score: "92.6%" }
    ]
  }
];
