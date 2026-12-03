"use client";

import { useEffect, useState, type ReactNode } from "react";
import { ArrowUpRight, BookOpen, Clapperboard, ImageOff, Trophy } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { artworkUrl, type Entry, interestRequest } from "@/lib/interests";

const sections = [
  { id: "sports", title: "Sports", description: "What I play and follow", Icon: Trophy, style: "bg-emerald-100 text-emerald-950 dark:bg-emerald-950 dark:text-emerald-100 sm:row-span-2" },
  { id: "anime", title: "Anime", description: "Favourite series and characters", Icon: Clapperboard, style: "bg-indigo-100 text-indigo-950 dark:bg-indigo-950 dark:text-indigo-100" },
  { id: "manga", title: "Manga", description: "Favourite reads", Icon: BookOpen, style: "bg-neutral-200 text-neutral-950 dark:bg-neutral-800 dark:text-neutral-100" },
];

const medals = ["bg-amber-200 text-amber-950", "bg-slate-200 text-slate-950", "bg-orange-200 text-orange-950"];

function Artwork({ entry }: { entry: Entry }) {
  const [failedUrl, setFailedUrl] = useState("");
  return (
    <div className="relative aspect-[4/5] overflow-hidden bg-chip">
      {entry.image && failedUrl !== entry.image ? (
        // Uploaded images are resized before storage. External artwork comes from its original host.
        // eslint-disable-next-line @next/next/no-img-element
        <img src={artworkUrl(entry.image)} alt="" loading="lazy" decoding="async" onError={() => setFailedUrl(entry.image)} className={`size-full ${entry.category === "team" ? "object-contain p-5" : "object-cover"}`} />
      ) : <ImageOff aria-hidden="true" className="absolute inset-0 m-auto size-8 opacity-50" />}
    </div>
  );
}

function EntryCard({ entry, rank }: { entry: Entry; rank?: number }) {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <button type="button" className="portfolio-card relative block w-full text-left motion-safe:transition hover:border-line-strong motion-safe:hover:-translate-y-0.5">
          <Artwork entry={entry} />
          {rank && <span className={`absolute left-2 top-2 rounded-md px-2 py-1 text-xs font-bold ${medals[rank - 1] ?? "bg-surface text-fg"}`}>#{rank}</span>}
          <span className="block break-words p-3 text-sm font-semibold">{entry.title}</span>
        </button>
      </DialogTrigger>
      <DialogContent className="max-h-[85dvh] overflow-y-auto motion-reduce:animate-none">
        <DialogTitle className="pr-6">{entry.title}</DialogTitle>
        <DialogDescription className="sr-only">Artwork, details and personal notes</DialogDescription>
        {entry.image && <div className="mx-auto w-full max-w-44"><Artwork entry={entry} /></div>}
        {entry.facts && <p className="whitespace-pre-wrap break-words text-sm text-muted">{entry.facts}</p>}
        {entry.thoughts && <div><h3 className="mb-1 text-sm font-semibold">My thoughts</h3><p className="whitespace-pre-wrap break-words text-sm leading-relaxed">{entry.thoughts}</p></div>}
        {entry.source && <a className="portfolio-link text-sm" href={entry.source} target="_blank" rel="noreferrer">Source <ArrowUpRight aria-hidden="true" className="size-3" /></a>}
      </DialogContent>
    </Dialog>
  );
}

function Ranking({ title, entries }: { title: string; entries: Entry[] }) {
  return (
    <section className="mt-8">
      <h2 className="portfolio-section-title">{title}</h2>
      {!entries.length && <p className="portfolio-card p-5 text-sm text-muted">No picks published yet.</p>}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
        {entries.slice(0, 3).map((entry, index) => (
          <div key={entry.id} className={index === 0 ? "col-span-2 sm:col-span-1 sm:col-start-2 sm:row-start-1" : index === 1 ? "sm:col-start-1 sm:row-start-1 sm:mt-6" : "sm:col-start-3 sm:row-start-1 sm:mt-10"}>
            <EntryCard entry={entry} rank={index + 1} />
          </div>
        ))}
      </div>
      {entries.length > 3 && <div className="mt-5 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
        {entries.slice(3).map((entry, index) => <EntryCard key={entry.id} entry={entry} rank={index + 4} />)}
      </div>}
    </section>
  );
}

function Sports({ entries }: { entries: Entry[] }) {
  const sports = entries.filter((entry) => entry.category === "sport");
  if (!sports.length) return <p className="portfolio-card p-5 text-sm text-muted">No sports published yet.</p>;
  return (
    <Tabs defaultValue={sports[0].id}>
      <TabsList className="h-auto flex-wrap justify-start" aria-label="Individual sports">
        {sports.map((sport) => <TabsTrigger key={sport.id} value={sport.id}>{sport.title}</TabsTrigger>)}
      </TabsList>
      {sports.map((sport) => (
        <TabsContent key={sport.id} value={sport.id} className="mt-5">
          <div className="portfolio-card mb-5 p-5">
            <h2 className="text-xl font-semibold">{sport.title}</h2>
            {sport.facts && <p className="mt-2 whitespace-pre-wrap text-sm text-muted">{sport.facts}</p>}
            {sport.thoughts && <p className="mt-2 whitespace-pre-wrap text-sm">{sport.thoughts}</p>}
            {(sport.image || sport.source) && <div className="mt-4 max-w-40"><EntryCard entry={sport} /></div>}
          </div>
          {(["team", "athlete"] as const).map((kind) => {
            const picks = entries.filter((entry) => entry.category === kind && entry.sport.toLowerCase() === sport.title.toLowerCase());
            if (!picks.length) return null;
            return <section key={kind} className="mb-6"><h3 className="mb-3 font-semibold">{kind === "team" ? "Teams and clubs" : "Athletes"}</h3><div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">{picks.map((entry) => <EntryCard key={entry.id} entry={entry} />)}</div></section>;
          })}
        </TabsContent>
      ))}
    </Tabs>
  );
}

export function InterestContent({ entries, status }: { entries: Entry[]; status?: ReactNode }) {
  const [active, setActive] = useState("sports");
  function jumpToCategory(id: string) {
    setActive(id);
    const tab = document.getElementById(`interest-tab-${id}`);
    tab?.focus({ preventScroll: true });
    tab?.scrollIntoView({ block: "start" });
  }

  return (
    <>
      <div className="my-9 grid gap-3 sm:grid-cols-[1.35fr_1fr]">
        {sections.map(({ id, title, description, Icon, style }) => (
          <button type="button" key={id} onClick={() => jumpToCategory(id)} className={`relative flex min-h-32 items-end overflow-hidden rounded-2xl p-5 text-left motion-safe:transition hover:brightness-95 dark:hover:brightness-110 sm:p-7 ${style}`}>
            <Icon aria-hidden="true" className="pointer-events-none absolute -right-4 -top-5 size-36 rotate-12 opacity-15 sm:size-44" />
            <ArrowUpRight aria-hidden="true" className="absolute right-4 top-4 size-5" />
            <span><span className={`block font-bold tracking-tight ${id === "sports" ? "text-4xl" : "text-2xl"}`}>{title}</span><span className="mt-1 block text-sm">{description}</span></span>
          </button>
        ))}
      </div>
      <Tabs value={active} onValueChange={setActive}>
        <TabsList aria-label="Interest categories" className="h-auto flex-wrap">
          {sections.map(({ id, title }) => <TabsTrigger id={`interest-tab-${id}`} key={id} value={id} className="scroll-mt-28">{title}</TabsTrigger>)}
        </TabsList>
        <TabsContent value="sports" className="mt-6">{status ?? <Sports entries={entries} />}</TabsContent>
        <TabsContent value="anime">
          {status ?? <>
            <Ranking title="Top 10 anime" entries={entries.filter((entry) => entry.category === "anime")} />
            <Ranking title="Top 10 anime characters" entries={entries.filter((entry) => entry.category === "character")} />
          </>}
        </TabsContent>
        <TabsContent value="manga">{status ?? <Ranking title="Top 10 manga" entries={entries.filter((entry) => entry.category === "manga")} />}</TabsContent>
      </Tabs>
    </>
  );
}

export default function Interests() {
  const [entries, setEntries] = useState<Entry[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    const controller = new AbortController();
    interestRequest<Entry[]>("/interests", { signal: controller.signal })
      .then(setEntries)
      .catch(() => { if (!controller.signal.aborted) setFailed(true); });
    return () => controller.abort();
  }, [attempt]);

  return (
    <main className="portfolio-shell py-14 sm:py-20">
      <h1 className="portfolio-title">Beyond the Code</h1>
      <p className="mt-4 text-muted">A glimpse into what I enjoy outside academics and technology.</p>
      <InterestContent entries={entries ?? []} status={entries === null ? (
        <div className="portfolio-card p-5 text-sm text-muted" role="status">
          {failed ? <>
            <p>Published interests are temporarily unavailable.</p>
            <button type="button" className="portfolio-link mt-2" onClick={() => { setFailed(false); setAttempt((value) => value + 1); }}>Retry</button>
          </> : "Loading published interests…"}
        </div>
      ) : undefined} />
    </main>
  );
}
