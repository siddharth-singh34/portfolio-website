import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Play } from "lucide-react";
import type { Project } from "../projects/data";

export default function ProjectCard({ project }: { project: Project }) {
  return (
    <article id={project.id} className="portfolio-card project-card">
      {project.image && (
        <div className="relative aspect-[16/9] overflow-hidden border-b border-line bg-chip">
          <Image src={project.image.src} alt={project.image.alt} fill className="object-cover object-top" unoptimized />
        </div>
      )}
      <div className="flex flex-1 flex-col p-5 sm:p-7">
        <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1 text-xs text-muted">
          <span>{project.kind}</span>
          <span className={project.status === "In development" ? "portfolio-accent" : ""}>{project.status}</span>
        </div>
        <h3 className="mt-3 text-2xl font-semibold tracking-tight">{project.title}</h3>
        <p className="mt-3 text-sm leading-7 text-muted">{project.description}</p>
        <ul aria-label="Technologies" className="mt-5 flex flex-wrap gap-2">
          {project.tags.map((tag) => <li key={tag} className="portfolio-tag">{tag}</li>)}
        </ul>
        {(project.sample || project.repository || project.demo) && (
          <div className="mt-auto flex flex-wrap items-center gap-x-4 gap-y-3 pt-5 text-sm">
            {project.sample && (
              <Link className="project-demo portfolio-primary" href={project.sample}>
                <Play aria-hidden="true" className="size-4" /> Try a sample save
              </Link>
            )}
            {project.repository && (
              <a className="project-repository portfolio-link" href={project.repository} target="_blank" rel="noreferrer">
                GitHub<ArrowUpRight aria-hidden="true" className="size-4" />
                <span className="sr-only"> for {project.title} (opens in a new tab)</span>
              </a>
            )}
            {project.demo && (
              <a className="project-demo portfolio-link" href={project.demo.href} target="_blank" rel="noreferrer">
                {project.demo.label}<ArrowUpRight aria-hidden="true" className="size-4" />
              </a>
            )}
          </div>
        )}
      </div>
    </article>
  );
}
