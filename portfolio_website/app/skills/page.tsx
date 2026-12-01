import type { Metadata } from "next";
import SkillIcon from "../components/SkillIcon";

export const metadata: Metadata = {
  title: "Technical skills",
  alternates: { canonical: "/skills" },
};

const groups = [
  { title: "Programming languages", skills: ["Python", "Java", "C", "C++", "JavaScript", "TypeScript", "SQL"] },
  { title: "Frameworks and libraries", skills: ["Next.js", "React", "Tailwind CSS", "shadcn/ui", "FastAPI", "PyQt6", "Recharts", "TanStack Table"] },
  { title: "Databases and cloud", skills: ["SQLite", "PostgreSQL", "Supabase", "Cloudflare D1", "Cloudflare Workers"] },
  { title: "Developer tools and APIs", skills: ["Git", "GitHub", "Node.js", "Vite", "Web Crypto API"] },
  { title: "Computer science", skills: ["Data Structures", "A* Search", "Graph Modelling", "Object-Oriented Programming", "Parsing", "Simulation"] },
];

export default function SkillsPage() {
  return (
    <main className="portfolio-shell py-14 sm:py-20">
      <h1 className="portfolio-title">Technical skills</h1>
      <div className="mt-10 grid gap-5 sm:grid-cols-2">
        {groups.map(({ title, skills }) => (
          <section key={title} className="portfolio-card p-5 sm:p-7">
            <h2 className="mb-4 text-lg font-semibold">{title}</h2>
            <ul className="flex flex-wrap gap-2">
              {skills.map((skill) => (
                <li key={skill} className="portfolio-tag inline-flex items-center gap-2">
                  <SkillIcon name={skill} className="size-4" />{skill}
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </main>
  );
}
