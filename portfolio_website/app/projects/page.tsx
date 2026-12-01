import type { Metadata } from "next";
import ProjectCard from "../components/ProjectCard";
import { projects } from "./data";

export const metadata: Metadata = {
  title: "Projects",
  description: "Explore Siddharth Singh’s personal software projects and HKU coursework, from football analytics to graph search.",
  alternates: { canonical: "/projects" },
};

export default function ProjectsPage() {
  return (
    <main className="portfolio-shell py-14 sm:py-20">
      <h1 className="portfolio-title">Projects</h1>
      <section aria-labelledby="personal" className="mt-10">
        <h2 id="personal" className="portfolio-section-title">Personal projects</h2>
        <div className="grid gap-5 sm:grid-cols-2">
          {projects.slice(0, 2).map((project) => <ProjectCard key={project.id} project={project} />)}
        </div>
      </section>
      <section aria-labelledby="coursework" className="mt-14">
        <h2 id="coursework" className="portfolio-section-title">Coursework and other projects</h2>
        <div className="grid gap-5 sm:grid-cols-2">
          {projects.slice(2).map((project) => <ProjectCard key={project.id} project={project} />)}
        </div>
      </section>
    </main>
  );
}
