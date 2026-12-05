import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { projects } from "../../data";
import SampleJournal from "./sample-journal";

export const metadata: Metadata = {
  title: "Game Library Sample Save",
  description: "Explore a sample Pokémon party and compare two saved checkpoints from the Game Library workflow.",
  alternates: { canonical: "/projects/game-library/demo" },
};

export default function GameLibraryDemo() {
  const repository = projects.find(({ id }) => id === "game-library")?.repository;

  return (
    <main className="portfolio-shell pb-16 pt-10 sm:pb-20 sm:pt-14">
      <nav aria-label="Game Library links" className="mb-8 flex flex-wrap items-center gap-x-6 gap-y-3 text-sm">
        <Link href="/projects#game-library" className="portfolio-link">
          <ArrowLeft aria-hidden="true" className="size-4" /> Projects
        </Link>
        {repository && (
          <a href={repository} target="_blank" rel="noreferrer" className="portfolio-link">
            GitHub <ArrowUpRight aria-hidden="true" className="size-4" />
          </a>
        )}
      </nav>
      <h1 className="portfolio-title">Game Library demo</h1>
      <p className="mt-4 max-w-2xl text-base leading-relaxed text-muted">
        Browse a sample Pokémon party and switch between checkpoints to see how the team changed.
        This preview uses fictional save data.
      </p>
      <SampleJournal />
    </main>
  );
}
