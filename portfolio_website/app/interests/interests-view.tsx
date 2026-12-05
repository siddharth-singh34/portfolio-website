"use client";

import { useEffect, useState, useSyncExternalStore, type ReactNode } from "react";
import Image from "next/image";
import { ArrowUpRight, ImageOff, Link2 } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { artworkUrl, type Entry, interestRequest, readInterestNotes } from "@/lib/interests";
import SportsShowcase from "./sports-showcase";
import { sports, type SportId } from "./sports-data";
import styles from "./interest-navigation.module.css";

const sections = [
  {
    id: "sports", title: "Sports", description: "My sporting world", image: "/interest-navigation/sports-de-bruyne.webp",
  },
  {
    id: "anime", title: "Anime", description: "Stories and characters", image: "/interest-navigation/anime-goku-jiren.webp",
  },
  {
    id: "manga", title: "Manga", description: "My favourite reads", image: "/interest-navigation/manga-guts.webp",
  },
];

const medals = ["bg-amber-200 text-amber-950", "bg-slate-200 text-slate-950", "bg-orange-200 text-orange-950"];

function subscribeToFragment(callback: () => void) {
  window.addEventListener("hashchange", callback);
  return () => window.removeEventListener("hashchange", callback);
}

function readFragment() {
  return window.location.hash.slice(1);
}

function emptyFragment() {
  return "";
}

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

export function CharacterPortrait({ image, alt = "", className }: { image: string; alt?: string; className: string }) {
  const [failedUrl, setFailedUrl] = useState("");
  return (
    <span className={`relative block shrink-0 overflow-hidden rounded-lg bg-chip ${className}`}>
      {image && image !== failedUrl ? (
        // AniList supplies the portrait at display resolution.
        // eslint-disable-next-line @next/next/no-img-element
        <img src={image} alt={alt} loading="lazy" decoding="async" onError={() => setFailedUrl(image)} className="size-full object-cover object-top" />
      ) : <ImageOff aria-hidden="true" className="absolute inset-0 m-auto size-4 text-muted" />}
    </span>
  );
}

function EntryCard({ entry, rank }: { entry: Entry; rank?: number }) {
  const { character, characterImage, characterReason, thoughts } = readInterestNotes(entry.thoughts);
  return (
    <Dialog>
      <DialogTrigger asChild>
        <button type="button" className="portfolio-card relative block w-full text-left motion-safe:transition hover:border-line-strong motion-safe:hover:-translate-y-0.5">
          <Artwork entry={entry} />
          {rank && <span className={`absolute left-2 top-2 rounded-md px-2 py-1 text-xs font-bold ${medals[rank - 1] ?? "bg-surface text-fg"}`}>#{rank}</span>}
          <span className="block break-words p-3">
            <span className="block text-sm font-semibold">{entry.title}</span>
            {character && <span className="mt-1 block text-xs text-muted">Favourite character · {character}</span>}
          </span>
        </button>
      </DialogTrigger>
      <DialogContent className="max-h-[85dvh] grid-cols-1 overflow-y-auto [overflow-wrap:anywhere] motion-reduce:animate-none">
        <DialogTitle className="pr-6">{entry.title}</DialogTitle>
        <DialogDescription className="sr-only">Artwork, details and personal notes</DialogDescription>
        {entry.image && <div className="mx-auto w-full max-w-44"><Artwork entry={entry} /></div>}
        {entry.facts && <p className="whitespace-pre-wrap text-sm text-muted">{entry.facts}</p>}
        {character && (
          <div className="flex items-center gap-4 rounded-xl border border-line bg-surface p-3">
            {characterImage && <CharacterPortrait image={characterImage} alt={`Portrait of ${character}`} className="h-28 w-20" />}
            <div className="min-w-0">
              <h3 className="mb-1 text-xs font-medium text-muted">Favourite character</h3>
              <p className="font-semibold">{character}</p>
              {characterReason?.trim() && (
                <div className="mt-3">
                  <h4 className="text-xs font-medium text-muted">Why I picked them</h4>
                  <p className="mt-1 whitespace-pre-wrap text-sm leading-relaxed">{characterReason}</p>
                </div>
              )}
            </div>
          </div>
        )}
        {thoughts && <div><h3 className="mb-1 text-sm font-semibold">My thoughts</h3><p className="whitespace-pre-wrap text-sm leading-relaxed">{thoughts}</p></div>}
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

export function InterestContent({ entries, status, shareable = false }: {
  entries: Entry[];
  status?: ReactNode;
  shareable?: boolean;
}) {
  const fragment = useSyncExternalStore(subscribeToFragment, readFragment, emptyFragment);
  const [previewCategory, setPreviewCategory] = useState("sports");
  const [previewSport, setPreviewSport] = useState<SportId>("football");
  const [shareFeedback, setShareFeedback] = useState<{ fragment: string; message: string }>();
  const linkedCategory = fragment === "anime" || fragment === "manga" ? fragment : "sports";
  const linkedSport = sports.find(({ id }) => id === fragment)?.id ?? "football";
  const active = shareable ? linkedCategory : previewCategory;
  const activeSport = shareable ? linkedSport : previewSport;
  const activeFragment = active === "sports" ? activeSport : active;

  function chooseCategory(category: string) {
    setShareFeedback(undefined);
    if (shareable) window.location.hash = category;
    else setPreviewCategory(category);
  }

  function chooseSport(sport: SportId) {
    setShareFeedback(undefined);
    if (shareable) window.location.hash = sport;
    else setPreviewSport(sport);
  }

  async function copyLink() {
    const url = new URL(window.location.href);
    url.hash = activeFragment;
    try {
      await navigator.clipboard.writeText(url.href);
      setShareFeedback({ fragment: activeFragment, message: "Link copied" });
    } catch {
      window.location.hash = activeFragment;
      setShareFeedback({ fragment: activeFragment, message: "Copy the link from the address bar." });
    }
  }

  return (
    <Tabs value={active} onValueChange={chooseCategory} activationMode="manual" data-category={active} className={`${styles.navigation} mt-5 gap-3`}>
      <TabsList aria-label="Interest categories" className="grid h-auto w-full grid-cols-3 items-stretch gap-2.5 bg-transparent p-0 sm:gap-3">
        {sections.map(({ id, title, description, image }) => (
          <TabsTrigger key={id} value={id} data-category={id} aria-label={title} className={styles.card}>
            <span className={styles.artwork}>
              <Image src={image} alt="" fill unoptimized className={styles.image} />
            </span>
            <span className={styles.caption}>
              <span className={styles.title}>{title}</span>
              <span className={styles.description}>{description}</span>
            </span>
          </TabsTrigger>
        ))}
      </TabsList>
      {shareable && (
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs">
          <button type="button" className="portfolio-link px-1 py-1" onClick={copyLink}>
            <Link2 aria-hidden="true" className="size-3.5" /> Copy link
          </button>
          <span role="status" className="text-muted">
            {shareFeedback?.fragment === activeFragment && shareFeedback.message}
          </span>
        </div>
      )}
      <TabsContent value="sports" className={styles.panel}><SportsShowcase active={activeSport} onChange={chooseSport} /></TabsContent>
      <TabsContent value="anime" className={styles.panel}>
        {status ?? <Ranking title="Top 10 anime" entries={entries.filter((entry) => entry.category === "anime")} />}
      </TabsContent>
      <TabsContent value="manga" className={styles.panel}>{status ?? <Ranking title="Top 10 manga" entries={entries.filter((entry) => entry.category === "manga")} />}</TabsContent>
    </Tabs>
  );
}

export default function Interests() {
  const [entries, setEntries] = useState<Entry[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    const controller = new AbortController();
    interestRequest<Entry[]>("/interests", { signal: AbortSignal.any([controller.signal, AbortSignal.timeout(12000)]) })
      .then(setEntries)
      .catch(() => { if (!controller.signal.aborted) setFailed(true); });
    return () => controller.abort();
  }, [attempt]);

  return (
    <main className="portfolio-shell scroll-mt-28 pb-14 pt-9 sm:pb-20 sm:pt-12">
      <h1 className="portfolio-title scroll-mt-28">Beyond the Code</h1>
      <p className="mt-4 text-muted">A glimpse into what I enjoy outside academics and technology.</p>
      <InterestContent shareable entries={entries ?? []} status={entries === null ? (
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
