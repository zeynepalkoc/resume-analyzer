export type SkillCategory =
  | "Frontend"
  | "Backend"
  | "Mobile"
  | "Cloud"
  | "Data"
  | "Tooling"
  | "Testing"
  | "Design";

export type SkillItem = {
  name: string;
  category: SkillCategory;
  aliases?: string[];
};

export const SKILLS_DB: SkillItem[] = [
  // Frontend
  { name: "JavaScript", category: "Frontend", aliases: ["js", "javascript"] },
  { name: "TypeScript", category: "Frontend", aliases: ["ts", "typescript"] },
  { name: "React", category: "Frontend", aliases: ["reactjs", "react.js"] },
  { name: "Next.js", category: "Frontend", aliases: ["nextjs", "next.js"] },
  { name: "Vue", category: "Frontend", aliases: ["vue.js", "vuejs"] },
  { name: "Angular", category: "Frontend", aliases: ["angularjs"] },
  { name: "Tailwind CSS", category: "Frontend", aliases: ["tailwind", "tailwindcss"] },
  { name: "HTML", category: "Frontend", aliases: ["html5"] },
  { name: "CSS", category: "Frontend", aliases: ["css3"] },

  // Backend
  { name: "Node.js", category: "Backend", aliases: ["node", "nodejs"] },
  { name: "Express", category: "Backend", aliases: ["express.js", "expressjs"] },
  { name: "Python", category: "Backend", aliases: ["py"] },
  { name: "C#", category: "Backend", aliases: ["csharp", "c-sharp"] },
  { name: ".NET", category: "Backend", aliases: ["dotnet", ".net core", "asp.net", "aspnet"] },

  // Cloud
  { name: "AWS", category: "Cloud", aliases: ["amazon web services"] },
  { name: "GCP", category: "Cloud", aliases: ["google cloud", "google cloud platform"] },
  { name: "Firebase", category: "Cloud", aliases: ["firestore"] },

  // Data
  { name: "SQL", category: "Data", aliases: ["postgres", "postgresql", "mysql"] },

  // Tooling
  { name: "Git", category: "Tooling", aliases: ["github", "gitlab"] },
  { name: "Docker", category: "Tooling", aliases: [] },

  // Testing
  { name: "Jest", category: "Testing", aliases: [] },
  { name: "Cypress", category: "Testing", aliases: [] },

  // Design
  { name: "Figma", category: "Design", aliases: [] },
];