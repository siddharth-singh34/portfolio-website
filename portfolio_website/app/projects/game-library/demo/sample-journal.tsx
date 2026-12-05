"use client";

import { useState } from "react";
import { ArrowRight, Layers3 } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

const colour = {
  Electric: "bg-amber-500/15 text-amber-900 dark:text-amber-200",
  Flying: "bg-sky-500/15 text-sky-900 dark:text-sky-200",
  Normal: "bg-neutral-500/15 text-neutral-800 dark:text-neutral-200",
  Poison: "bg-violet-500/15 text-violet-900 dark:text-violet-200",
  Grass: "bg-emerald-500/15 text-emerald-900 dark:text-emerald-200",
};

type PartyMember = { name: string; level: number; types: (keyof typeof colour)[] };
const checkpoints: { id: string; title: string; party: PartyMember[] }[] = [
  {
    id: "earlier", title: "Earlier checkpoint",
    party: [
      { name: "Pikachu", level: 18, types: ["Electric"] },
      { name: "Bulbasaur", level: 16, types: ["Grass", "Poison"] },
      { name: "Pidgeotto", level: 18, types: ["Normal", "Flying"] },
    ],
  },
  {
    id: "later", title: "Later checkpoint",
    party: [
      { name: "Pikachu", level: 36, types: ["Electric"] },
      { name: "Bulbasaur", level: 31, types: ["Grass", "Poison"] },
      { name: "Pidgeotto", level: 33, types: ["Normal", "Flying"] },
      { name: "Eevee", level: 25, types: ["Normal"] },
    ],
  },
];

function Party({ party, earlierParty }: { party: PartyMember[]; earlierParty?: PartyMember[] }) {
  const [active, setActive] = useState(party[0].name);
  const selected = party.find(({ name }) => name === active) ?? party[0];
  const previous = earlierParty?.find(({ name }) => name === selected.name);

  return (
    <div className="grid min-w-0 gap-4 md:grid-cols-[minmax(0,1fr)_minmax(0,0.8fr)]">
      <section className="rounded-xl border border-line bg-base p-3 sm:p-4" aria-label="Party members">
        <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2 px-1">
          <h2 className="text-sm font-semibold">Party</h2>
          <p className="text-xs text-muted">{party.length} of 6 slots</p>
        </div>
        <ul className="grid gap-2">
          {party.map(({ name, level, types }) => (
            <li key={name}>
              <button type="button" aria-pressed={name === active} onClick={() => setActive(name)}
                className="flex w-full items-center gap-3 rounded-lg border border-transparent px-2.5 py-2 text-left transition hover:bg-chip aria-pressed:border-line-strong aria-pressed:bg-chip">
                <span aria-hidden="true" className={`grid size-9 shrink-0 place-items-center rounded-md font-mono text-sm font-semibold ${colour[types[0]]}`}>
                  {name[0]}
                </span>
                <span className="min-w-0 flex-1 break-words text-sm font-semibold">{name}</span>
                <span className="shrink-0 font-mono text-xs text-muted">Lv. {level}</span>
              </button>
            </li>
          ))}
        </ul>
      </section>
      <section className="min-w-0 rounded-xl border border-line bg-base p-4 sm:p-5" aria-label="Selected party member" aria-live="polite">
        <h2 className="break-words text-2xl font-semibold tracking-tight">{selected.name}</h2>
        <ul aria-label="Types" className="mt-3 flex flex-wrap gap-2">
          {selected.types.map((type) => (
            <li key={type} className={`rounded-md px-2 py-1 text-xs font-medium ${colour[type]}`}>{type}</li>
          ))}
        </ul>
        <div className="mt-5 border-t border-line pt-4">
          <p className="text-xs font-medium text-muted">Level</p>
          <p className="mt-2 flex flex-wrap items-center gap-2 font-mono text-2xl tabular-nums">
            {previous && (
              <><span className="text-muted">{previous.level}</span><ArrowRight aria-hidden="true" className="size-4 text-muted" /></>
            )}
            <span>{selected.level}</span>
          </p>
          {earlierParty && (
            <p className="mt-2 text-sm text-muted">
              {previous ? `Gained ${selected.level - previous.level} levels since the earlier checkpoint.` : "Joined the party after the earlier checkpoint."}
            </p>
          )}
        </div>
      </section>
    </div>
  );
}

export default function SampleJournal() {
  return (
    <section aria-labelledby="sample-journal-title" className="portfolio-card mt-8 p-4 sm:p-6">
      <h2 id="sample-journal-title" className="mb-4 flex items-center gap-2 text-xl font-semibold tracking-tight">
        <Layers3 aria-hidden="true" className="portfolio-accent size-5" /> Save checkpoints
      </h2>
      <Tabs defaultValue={checkpoints[0].id} className="min-w-0 gap-4">
        <TabsList aria-label="Save checkpoints" className="h-auto w-full flex-wrap justify-start sm:w-fit">
          {checkpoints.map(({ id, title }) => (
            <TabsTrigger key={id} value={id} className="min-h-9 flex-none whitespace-nowrap px-3">{title}</TabsTrigger>
          ))}
        </TabsList>
        {checkpoints.map(({ id, party }, index) => (
          <TabsContent key={id} value={id} className="min-w-0">
            <Party party={party} earlierParty={index ? checkpoints[index - 1].party : undefined} />
          </TabsContent>
        ))}
      </Tabs>
    </section>
  );
}
