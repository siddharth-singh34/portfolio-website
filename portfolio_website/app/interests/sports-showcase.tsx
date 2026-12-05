import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { sports, type SportId, type Subject } from "./sports-data";
import styles from "./sports-showcase.module.css";

function Credit({ credit, onStage = false }: { credit: NonNullable<Subject["credit"]>; onStage?: boolean }) {
  const isPublicDomain = credit.license.startsWith("publicdomain");
  const uri = isPublicDomain ? credit.license : `licenses/${credit.license}`;
  const name = isPublicDomain ? "Public domain" : `CC ${credit.license.replace("by-sa/", "BY-SA ").replace("by/", "BY ")}`;
  return (
    <p className={`text-xs leading-relaxed ${onStage ? styles.secondary : "text-muted"}`}>
      <a className="underline underline-offset-2" href={`https://commons.wikimedia.org/wiki/File:${encodeURIComponent(credit.file.replaceAll(" ", "_"))}`}>{credit.author}</a>
      {" · "}<a className="underline underline-offset-2" href={`https://creativecommons.org/${uri}/`}>{name}</a>
      {" · Cropped or resized for web"}
    </p>
  );
}

function Picture({ subject }: { subject: Subject }) {
  return (
    <Image
      src={`/sports/${subject.artwork}`}
      alt=""
      fill
      unoptimized
      style={{ objectPosition: subject.photo?.position }}
      className={`object-cover ${styles.picture}`}
    />
  );
}

function SportsCard({ subject, team = false }: { subject: Subject; team?: boolean }) {
  return (
    <figure className={team ? "min-w-0" : "min-w-0 max-w-full"}>
      <Dialog>
        <DialogTrigger asChild>
          <button type="button" className={`${styles.card} ${team ? styles.team : styles.athlete} relative isolate flex w-full items-end overflow-hidden rounded-2xl border text-left text-white`}>
            <Picture subject={subject} />
            <span className={styles.shade} aria-hidden="true" />
            {subject.emblem && (
              <span className="absolute right-3 top-3 w-20 rounded-lg bg-[var(--sports-accent)] p-1.5 shadow-lg sm:right-5 sm:top-5 sm:w-28">
                <Image src={`/sports/${subject.emblem.artwork}.webp`} width={subject.emblem.width} height={subject.emblem.height} alt={subject.emblem.alt} unoptimized className="h-auto w-full rounded" />
              </span>
            )}
            <span className="relative flex w-full items-end justify-between gap-3 p-4 sm:p-5">
              <span className="min-w-0">
                <span className="block text-xs font-semibold uppercase tracking-wider text-[var(--sports-accent)]">{subject.label}</span>
                <span className={`mt-1 block break-words font-bold tracking-tight ${team ? "text-3xl sm:text-4xl" : "text-xl sm:text-2xl"}`}>{subject.name}</span>
                <span className="mt-1 block text-sm text-white/85">{subject.subtitle}</span>
              </span>
              <ArrowUpRight aria-hidden="true" className="size-5 shrink-0 text-[var(--sports-accent)]" />
            </span>
          </button>
        </DialogTrigger>
        <DialogContent className="max-h-[85dvh] overflow-y-auto motion-reduce:animate-none sm:max-w-lg">
          <DialogTitle className="pr-6 text-2xl">{subject.name}</DialogTitle>
          <DialogDescription>{subject.subtitle}</DialogDescription>
          {subject.photo ? (
            <Image
              src={`/sports/${subject.artwork}`}
              alt={subject.photo.alt}
              width={subject.photo.width}
              height={subject.photo.height}
              unoptimized
              className="mx-auto h-auto max-h-[52dvh] w-auto max-w-full rounded-xl object-contain"
            />
          ) : (
            <div className="relative isolate aspect-[16/7] overflow-hidden rounded-xl bg-surface">
              <Picture subject={subject} />
            </div>
          )}
          <section aria-label="Career highlights">
            <h3 className="mb-2 font-semibold">{team ? "Club highlights" : "Career highlights"}</h3>
            <ul className="list-disc space-y-1 pl-5 text-sm leading-relaxed text-muted">
              {subject.highlights.map((highlight) => <li key={highlight}>{highlight}</li>)}
            </ul>
          </section>
          <div className="flex flex-wrap gap-x-4 gap-y-2 text-sm">
            <a className="portfolio-link" href={subject.source}>Official highlights</a>
            {subject.identitySource && <a className="portfolio-link" href={subject.identitySource}>Official team identity</a>}
          </div>
          {subject.credit && <Credit credit={subject.credit} />}
        </DialogContent>
      </Dialog>
      {(subject.credit || subject.emblem) && (
        <figcaption className="mt-2 space-y-1 px-1">
          {subject.credit && <Credit credit={subject.credit} onStage />}
          {subject.emblem && <Credit credit={subject.emblem.credit} onStage />}
        </figcaption>
      )}
    </figure>
  );
}

export default function SportsShowcase({ active, onChange }: { active: SportId; onChange: (value: SportId) => void }) {
  return (
    <Tabs value={active} onValueChange={(value) => {
      const sport = sports.find(({ id }) => id === value);
      if (sport) onChange(sport.id);
    }} activationMode="manual" className="gap-3">
      <TabsList aria-label="Choose a sport" className="grid h-auto w-full grid-cols-2 gap-1 rounded-xl border border-line bg-surface p-1 sm:grid-cols-4">
        {sports.map((sport) => (
          <TabsTrigger key={sport.id} value={sport.id} data-sport={sport.id} className={`${styles.tab} h-10 motion-reduce:transition-none`}>
            {sport.name}
          </TabsTrigger>
        ))}
      </TabsList>
      {sports.map((sport) => {
        const stories = sport.athletes.flatMap(({ story }) => story ? [story] : []);
        if (sport.id === "football") stories.reverse();
        return (
        <TabsContent key={sport.id} value={sport.id} data-sport={sport.id} className={`${styles.stage} isolate overflow-hidden rounded-3xl border p-4 sm:p-7 lg:p-9`}>
          <div className={styles.markings} aria-hidden="true"><i /><i /><i /></div>
          <header className="relative mb-6 max-w-xl">
            <h2 className="text-3xl font-bold tracking-tight sm:text-5xl">{sport.heading}</h2>
            <p className={`mt-2 text-sm leading-relaxed sm:text-base ${styles.secondary}`}>{sport.description}</p>
          </header>
          {!!stories.length && (
            <section aria-label={`How I got into ${sport.name}`} className={`relative mb-7 grid gap-4 ${stories.length > 1 ? "sm:grid-cols-2" : "max-w-2xl"}`}>
              {stories.map(({ heading, text }) => (
                <div key={heading} className="flex flex-col gap-2 rounded-xl border border-white/15 bg-black/25 px-4 py-4 sm:px-5">
                  <h3 className="text-base font-semibold text-[var(--sports-accent)]">{heading}</h3>
                  <p className={`${styles.secondary} text-sm leading-7`}>{text}</p>
                </div>
              ))}
            </section>
          )}
          <div className="relative grid gap-5">
            {sport.team && <SportsCard subject={sport.team} team />}
            <div className={`grid gap-5 ${sport.athletes.length > 1 ? "sm:grid-cols-2" : "max-w-md"}`}>
              {sport.athletes.map((athlete) => <SportsCard key={athlete.name} subject={athlete} />)}
            </div>
          </div>
        </TabsContent>
        );
      })}
    </Tabs>
  );
}
