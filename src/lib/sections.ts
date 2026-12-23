export type SectionId =
  | "about"
  | "experience"
  | "projects"
  | "personal-life"
  | "geek-out";

export type Section = {
  id: SectionId;
  label: string;
};

export const sections: Section[] = [
  {
    id: "about",
    label: "About Me",
  },
  {
    id: "experience",
    label: "Experience",
  },
  {
    id: "projects",
    label: "Projects",
  },
  {
    id: "geek-out",
    label: "Geek Out",
  },
  {
    id: "personal-life",
    label: "Life",
  },
];
