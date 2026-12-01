import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import ProjectCard from "./components/ProjectCard";
import { projects } from "./projects/data";

export const metadata: Metadata = { alternates: { canonical: "/" } };

export default function Home() {
  return (
    <main className="portfolio-shell">
      <section className="grid items-center gap-10 py-12 sm:py-20 md:grid-cols-[minmax(0,1fr)_15rem] lg:grid-cols-[minmax(0,1fr)_18rem]">
        <div>
          <p className="portfolio-accent font-mono text-xs font-semibold uppercase tracking-[0.16em]">Computer Science · HKU</p>
          <h1 className="portfolio-title mt-4">Siddharth Singh</h1>
          <p className="mt-5 max-w-xl text-lg leading-relaxed text-fg-soft">
            I’m a Computer Science undergraduate at the University of Hong Kong. I build software around the things I’m curious about, from comparing football players to turning Pokémon saves into a game journal.
          </p>
          <div id="contact" className="mt-7 flex scroll-mt-24 flex-wrap items-center gap-3">
            <Link className="portfolio-primary" href="#featured">Explore my projects <ArrowRight aria-hidden="true" className="size-4" /></Link>
            <Link className="portfolio-link px-3 py-2" href="/contact">Get in touch</Link>
          </div>
          <div className="mt-5 flex flex-wrap gap-x-5 gap-y-2 text-sm">
            <a className="portfolio-link" href="https://github.com/siddharth-singh34">GitHub</a>
            <a className="portfolio-link" href="https://www.linkedin.com/in/siddharth-singh-28697037b/">LinkedIn</a>
          </div>
        </div>
        <div className="relative aspect-[4/5] w-full max-w-52 overflow-hidden rounded-2xl border border-line bg-surface md:max-w-none">
          <Image src="/siddharth.jpeg" alt="Siddharth Singh" fill preload sizes="(min-width: 1024px) 288px, (min-width: 768px) 240px, 208px" className="object-cover object-[center_38%]" />
        </div>
      </section>
      <section id="featured" className="scroll-mt-24 border-t border-line pt-10" aria-labelledby="featured-title">
        <div className="mb-5 flex flex-wrap items-baseline justify-between gap-3">
          <h2 id="featured-title" className="text-2xl font-semibold tracking-tight">Featured projects</h2>
          <Link href="/projects" className="portfolio-link">All projects <ArrowRight aria-hidden="true" className="size-4" /></Link>
        </div>
        <div className="grid gap-5 sm:grid-cols-2">
          {projects.slice(0, 2).map((project) => <ProjectCard key={project.id} project={project} />)}
        </div>
      </section>
      <section id="about" className="mt-14 border-t border-line py-10" aria-labelledby="about-title">
        <h2 id="about-title" className="portfolio-section-title">About</h2>
        <p className="max-w-2xl leading-7 text-fg-soft">
          I joined HKU in 2025 on the HKU Undergraduate Entrance Scholarship for Outstanding Academic Talents. I completed Harvard’s CS50 and learned SQL and web development during a data-integration internship at Justransform. Away from the keyboard, I’ve coached basketball and volleyball camps, played striker for my school football team, and volunteered with rural community programmes in India.
        </p>
        <Link href="/education" className="portfolio-link mt-5">Education and experience <ArrowRight aria-hidden="true" className="size-4" /></Link>
      </section>
    </main>
  );
}
