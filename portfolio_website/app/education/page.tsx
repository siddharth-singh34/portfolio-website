import type { Metadata } from "next";
import Image from "next/image";
import { ArrowUpRight } from "lucide-react";

import Skills from "../components/Skills";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";

export const metadata: Metadata = { title: "Education and experience", alternates: { canonical: "/education" } };

export default function EducationPage() {
  const schools = [
    {
      id: "sahyadri",
      name: "Sahyadri School - India",
      website: "https://www.sahyadrischool.org/",
      bgImage: "/SC_hall2-scaled.jpg",
      degree: "High School Diploma",
      dates: "Jun 2019 – Mar 2025",
      grade: "95.0%",
      activities: [
        "Student Council",
        "Acted in Two Theatrical Performances",
        "Part of School Football Team",
      ],
      honors: [] as {
        title: string;
        issuer: string;
        description: string;
      }[],
      skills: [
        "Boolean Logic",
        "UNESCO Education for Sustainable Development (ESD) Learning Objective",
        "Public Speaking",
        "Calculus",
        "Object-Oriented Programming (OOP)",
        "Java",
      ],
    },
    {
      id: "hku",
      name: "The University of Hong Kong",
      website: "https://www.hku.hk/",
      bgImage: "/HKU-campus.png",
      degree: "Bachelor of Engineering in Computer Science · School of Computing and Data Science",
      dates: "Sep 2025 – May 2029 (expected)",
      grade: "",
      activities: [
        "Event Coordinator of South Asian Society",
        "HKU Student Ambassador 2025",
      ],
      honors: [
        {
          title:
            "HKU Undergraduate Entrance Scholarship for Outstanding Academic Talents",
          issuer: "The University of Hong Kong",
          description:
            "Recipient of the HKU Undergraduate Entrance Scholarship for Outstanding Academic Talents, awarded to the top tier of incoming students at the University of Hong Kong based on academic merit and outstanding potential.",
        },
      ],
      skills: [
        "Mathematics",
        "Artificial Intelligence (AI)",
        "Python (Programming Language)",
        "Object-Oriented Programming (OOP)",
        "C (Programming Language)",
      ],
    },
  ];

  return (
    <main className="bg-transparent text-fg">
      <div className="portfolio-shell py-14 sm:py-20">
        <h1 className="portfolio-title mb-10">Education and experience</h1>

        <div className="grid gap-6">
          {[...schools].reverse().map((s) => (
            <Card
              key={s.id}
              id={s.id}
              className="portfolio-card group relative gap-0 p-6 scroll-mt-24"
            >
              {/* Campus photo background, fades in on hover */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-cover bg-center opacity-[0.08]"
                style={{ backgroundImage: `url(${s.bgImage})` }}
              />


              <div className="relative z-10">
              <div className="flex items-center gap-2">
                <h2 className="text-xl font-semibold">{s.name}</h2>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      asChild
                      variant="outline"
                      size="icon-sm"
                      aria-label={`Visit ${s.name} website`}
                    >
                      <a href={s.website} target="_blank" rel="noreferrer">
                        <ArrowUpRight />
                      </a>
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>Visit {s.name} website</TooltipContent>
                </Tooltip>
              </div>
              <p className="mt-1 text-sm text-fg-soft">{s.degree}</p>
              <p className="mt-1 text-sm text-faint">{s.dates}</p>

              {s.grade ? (
                <p className="mt-3 text-sm text-fg-soft">Grade: {s.grade}</p>
              ) : null}

              <div className="mt-3 text-sm text-muted leading-relaxed">
                <p className="text-fg-soft">Activities and societies:</p>
                <ul className="mt-1 list-disc list-inside">
                  {s.activities.map((a) => (
                    <li key={a}>{a}</li>
                  ))}
                </ul>
              </div>

              {s.honors.length ? (
                <div className="mt-4 border-t border-line pt-4">
                  <p className="text-sm font-medium text-accent">
                    Honors &amp; awards
                  </p>
                  <div className="mt-2 space-y-3">
                    {s.honors.map((h) => (
                      <div key={h.title}>
                        <p className="text-sm font-semibold">{h.title}</p>
                        <p className="text-xs text-faint">
                          Issued by {h.issuer}
                        </p>
                        <p className="mt-1 text-sm text-muted leading-relaxed">
                          {h.description}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              ) : null}

              <Skills skills={s.skills} />
              </div>
            </Card>
          ))}
        </div>
        <section id="experience" className="mt-12 scroll-mt-24" aria-labelledby="experience-title">
          <h2 id="experience-title" className="portfolio-section-title">Experience</h2>
          <div className="grid gap-5">
            <article className="portfolio-card grid gap-5 p-6 sm:grid-cols-[minmax(0,1fr)_12rem] sm:items-start">
              <div>
                <p className="portfolio-accent text-sm font-medium">Web Developer Intern</p>
                <h3 className="mt-2 text-xl font-semibold">Exlitem</h3>
                <p className="mt-1 text-sm text-muted"><time dateTime="2026-06-15">Jun 15</time> – <time dateTime="2026-08-14">Aug 14, 2026</time></p>
                <p className="mt-3 text-sm leading-7 text-muted">Built parts of Exlitem’s websites, with a focus on its website generator. Also contributed to feature improvements, testing, and troubleshooting.</p>
              </div>
              <a href="/certificates/exlitem-internship.pdf" target="_blank" rel="noreferrer" className="group block w-full max-w-64 rounded-xl border border-line bg-base p-2 transition hover:border-line-strong">
                <Image src="/certificates/exlitem-preview.webp" alt="" width={481} height={680} unoptimized className="mx-auto h-32 w-full rounded-lg object-contain" />
                <span className="mt-2 flex items-center justify-between gap-2 px-1 text-xs font-semibold text-fg group-hover:underline">
                  Internship certificate (PDF)<ArrowUpRight aria-hidden="true" className="size-4 shrink-0" />
                  <span className="sr-only"> (opens in a new tab)</span>
                </span>
              </a>
            </article>
            <article className="portfolio-card p-6">
              <p className="portfolio-accent text-sm font-medium">Data integration internship</p>
              <h3 className="mt-2 text-xl font-semibold">Justransform</h3>
              <p className="mt-3 text-sm leading-7 text-muted">Learned SQL and web development during a short data-integration internship.</p>
            </article>
          </div>
        </section>
        <section className="mt-12" aria-labelledby="coursework-title">
          <h2 id="coursework-title" className="portfolio-section-title">Selected coursework</h2>
          <ul className="portfolio-card space-y-3 p-6 text-sm text-fg-soft">
            <li>HKU · Computer Programming (COMP1117)</li>
            <li>HKU · Artificial Intelligence Literacy I (AILT1001)</li>
            <li>HKU · University Mathematics II (MATH1013)</li>
            <li>Harvard’s CS50</li>
          </ul>
        </section>
      </div>
    </main>
  );
}
