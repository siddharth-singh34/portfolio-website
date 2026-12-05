"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  anilistCharacterImage,
  interestRequest,
  InterestsRequestError,
  labels,
  MAX_CHARACTER_REASON_LENGTH,
  MAX_FAVOURITE_CHARACTER_LENGTH,
  MAX_INTEREST_THOUGHTS_LENGTH,
  readInterestNotes,
  writeInterestNotes,
  type Entry,
} from "@/lib/interests";
import { importAniListRanking, optimizeUpload, searchAniList } from "@/lib/interest-media";
import { CharacterPortrait, InterestContent } from "../interests-view";

type Draft = { entries: Entry[]; revision: number };
type SearchResult = Awaited<ReturnType<typeof searchAniList>>[number];
const listPath = "/interests/editor";
const editableCategories = ["anime", "manga"] as const;
type EditableCategory = (typeof editableCategories)[number];

function headers() {
  return { Authorization: "Bearer " + localStorage.getItem("token"), "Content-Type": "application/json" };
}

function FavouriteCharacterField({ character, image, onChange }: {
  character: string;
  image: string;
  onChange: (character: string, image: string) => void;
}) {
  const [name, setName] = useState(character);
  const [lookup, setLookup] = useState<{ term: string; results: SearchResult[]; message: string } | null>(null);
  const [searching, setSearching] = useState(false);
  const term = name.trim();
  const current = lookup?.term === term ? lookup : null;

  async function search() {
    if (searching || term.length < 2) return;
    setSearching(true);
    setLookup(null);
    try {
      const results = (await searchAniList("character", term)).filter((result) => result.title?.trim());
      setLookup({ term, results, message: results.length ? "" : "No matching characters. You can still save the name." });
    } catch (error) {
      setLookup({ term, results: [], message: (error as Error).message });
    } finally {
      setSearching(false);
    }
  }

  return (
    <div className="grid gap-2">
      <label htmlFor="favourite-character" className="text-sm font-medium">Favourite character</label>
      <div className="flex gap-2">
        <Input
          id="favourite-character"
          aria-describedby="favourite-character-hint"
          className="min-w-0"
          maxLength={MAX_FAVOURITE_CHARACTER_LENGTH}
          value={name}
          onChange={(e) => {
            const next = e.target.value;
            setName(next);
            setLookup(null);
            onChange(next, next.trim() === character ? image : "");
          }}
          onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); void search(); } }}
        />
        <Button type="button" variant="outline" disabled={searching || term.length < 2} onClick={search}>Search characters</Button>
      </div>
      <p id="favourite-character-hint" className="text-xs text-muted">Choose an AniList match to add its portrait, or save the name on its own.</p>
      {image && (
        <div className="flex items-center gap-3 rounded-lg border border-line p-2 text-sm">
          <CharacterPortrait image={image} className="h-12 w-9" />
          <span>Portrait selected</span>
        </div>
      )}
      <p role="status" className="text-xs text-muted empty:hidden">
        {searching ? "Searching AniList…" : current?.message || (current?.results.length ? "Choose a character below." : "")}
      </p>
      {current?.results.map((result) => {
        const portrait = anilistCharacterImage(result.image);
        return (
          <Button key={result.source} type="button" variant="outline" className="h-auto justify-start whitespace-normal p-2 text-left" onClick={() => {
            const selected = result.title.trim().slice(0, MAX_FAVOURITE_CHARACTER_LENGTH);
            setName(selected);
            setLookup(null);
            onChange(selected, portrait);
          }}>
            <CharacterPortrait image={portrait} className="h-12 w-9" />
            <span className="min-w-0 break-words">
              <span className="block">{result.title}</span>
              {result.facts && <span className="block text-xs font-normal text-muted">{result.facts}</span>}
            </span>
          </Button>
        );
      })}
    </div>
  );
}

function Editor({ entry, change }: { entry: Entry; change: (patch: Partial<Entry>) => void }) {
  const [term, setTerm] = useState("");
  const [results, setResults] = useState<SearchResult[] | null>(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const { category } = entry;
  const notes = readInterestNotes(entry.thoughts);
  async function search() {
    if (category !== "anime" && category !== "manga") return;
    setBusy(true);
    setMessage("");
    try { setResults(await searchAniList(category, term)); }
    catch (error) { setResults(null); setMessage((error as Error).message); }
    finally { setBusy(false); }
  }

  async function upload(file?: File) {
    if (!file) return;
    setBusy(true);
    setMessage("");
    try { change({ image: await optimizeUpload(file) }); }
    catch (error) { setMessage((error as Error).message); }
    finally { setBusy(false); }
  }

  return (
    <div className="portfolio-card grid gap-4 p-5">
      <div className="grid gap-2">
        <label htmlFor="interest-search" className="text-sm font-medium">Search AniList</label>
        <div className="flex gap-2"><Input id="interest-search" value={term} onChange={(e) => setTerm(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter" && !busy) void search(); }} /><Button type="button" disabled={busy} onClick={search}>Search</Button></div>
        {results?.length === 0 && <p className="text-sm text-muted">No matching results.</p>}
        {results?.map((result) => <Button key={result.source} type="button" variant="outline" className="h-auto justify-start whitespace-normal text-left" onClick={() => { change(result); setResults(null); }}>{result.title}</Button>)}
      </div>
      <label className="grid gap-1 text-sm">Name<Input maxLength={200} value={entry.title} onChange={(e) => change({ title: e.target.value })} /></label>

      <label className="grid gap-1 text-sm">Factual details<Textarea maxLength={2000} value={entry.facts} onChange={(e) => change({ facts: e.target.value })} /></label>
      <FavouriteCharacterField character={notes.character} image={notes.characterImage} onChange={(character, characterImage) => {
        change({ thoughts: writeInterestNotes({ ...notes, character, characterImage }) });
      }} />
      {notes.character && (
        <label className="grid gap-1 text-sm">
          Why I picked them <span className="text-xs text-muted">Optional. Shown beside this character on the published title.</span>
          <Textarea rows={3} maxLength={MAX_CHARACTER_REASON_LENGTH} value={notes.characterReason ?? ""} onChange={(e) => {
            change({ thoughts: writeInterestNotes({ ...notes, characterReason: e.target.value }) });
          }} />
        </label>
      )}
      <label className="grid gap-1 text-sm">Personal thoughts<Textarea maxLength={MAX_INTEREST_THOUGHTS_LENGTH} value={notes.thoughts} onChange={(e) => change({ thoughts: writeInterestNotes({ ...notes, thoughts: e.target.value }) })} /></label>
      <label className="grid gap-1 text-sm">Source URL<Input type="url" value={entry.source} onChange={(e) => change({ source: e.target.value })} /></label>
      <label className="grid gap-1 text-sm">Artwork URL<Input type="url" value={entry.image.startsWith("data:") ? "" : entry.image} onChange={(e) => change({ image: e.target.value })} /></label>
      <label className="grid gap-1 text-sm">Upload or replace artwork<Input type="file" disabled={busy} accept="image/jpeg,image/png,image/webp,image/gif,image/avif" onChange={(e) => { void upload(e.target.files?.[0]); e.target.value = ""; }} /></label>
      {entry.image && <Button type="button" variant="outline" onClick={() => change({ image: "" })}>Remove artwork</Button>}
      <p role="status" className="text-sm text-muted">{busy ? "Working…" : message || (entry.image.startsWith("data:") ? "Image ready to save." : "")}</p>
    </div>
  );
}

export default function ManageInterests() {
  const [draft, setDraft] = useState<Draft | null>(null);
  const [category, setCategory] = useState<EditableCategory>("anime");
  const [selected, setSelected] = useState("");
  const [dragging, setDragging] = useState("");
  const [state, setState] = useState("Loading draft…");
  const [saving, setSaving] = useState(false);
  const [preview, setPreview] = useState(false);
  const [needsLogin, setNeedsLogin] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [rankLinks, setRankLinks] = useState("");
  const [importing, setImporting] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    interestRequest<Draft>(listPath, { headers: headers(), signal: controller.signal })
      .then((value) => { setDraft(value); setState(""); })
      .catch((error) => {
        if (controller.signal.aborted) return;
        const code = error instanceof InterestsRequestError ? error.status : undefined;
        setNeedsLogin(code === 401);
        setState(code === 404 ? "The Interests editor is unavailable until the backend update is deployed." :
          code === 401 ? "Sign in with the owner account to manage interests." :
          "Couldn’t connect to the Interests editor.");
      });
    return () => controller.abort();
  }, [attempt]);

  if (!draft) return (
    <main className="portfolio-shell py-14">
      <h1 className="portfolio-title">Manage interests</h1>
      <p role="status" className="mt-5">{state}</p>
      {needsLogin ? <Link href="/login" className="portfolio-link mt-4">Log in</Link> :
        state !== "Loading draft…" && <Button variant="outline" className="mt-4" onClick={() => {
          setState("Loading draft…");
          setAttempt((value) => value + 1);
        }}>Retry</Button>}
    </main>
  );

  const { entries, revision } = draft;
  const visible = entries.filter((entry) => entry.category === category);
  const entry = visible.find((item) => item.id === selected);
  const full = entries.length >= 80 || visible.length >= 10;

  function updateEntries(next: Entry[]) {
    setDraft({ entries: next, revision });
    setState("Unsaved changes");
  }

  function add() {
    const next = { id: crypto.randomUUID(), category, title: "", sport: "", facts: "", thoughts: "", image: "", source: "" };
    updateEntries([...entries, next]);
    setSelected(next.id);
  }

  function move(id: string, target: number) {
    const from = visible.findIndex((item) => item.id === id);
    if (from < 0 || from === target || target < 0 || target >= visible.length) return;
    const next = visible.slice();
    const [moved] = next.splice(from, 1);
    next.splice(target, 0, moved);
    let index = 0;
    updateEntries(entries.map((item) => item.category === category ? next[index++] : item));
  }

  function remove(item: Entry) {
    updateEntries(entries.filter((other) => other.id !== item.id));
    if (selected === item.id) setSelected("");
  }

  async function importRanking() {
    setImporting(true);
    setState("Checking AniList links…");
    try {
      const results = await importAniListRanking(category, rankLinks);
      const next = results.map((result): Entry => {
        const existing = visible.find((item) => item.source === result.source ||
          item.title.toLowerCase() === result.title.toLowerCase());
        return existing
          ? { ...result, ...existing, source: existing.source || result.source }
          : { ...result, id: crypto.randomUUID(), category, sport: "", thoughts: "" };
      });
      updateEntries([...entries.filter((item) => item.category !== category), ...next]);
      setRankLinks("");
      setSelected("");
      setState(`Loaded ${next.length} ranked entries. Review your draft before publishing.`);
    } catch (error) {
      setState((error as Error).message);
    } finally {
      setImporting(false);
    }
  }

  async function save(publish: boolean) {
    const oversized = entries.find((item) => Array.from(item.thoughts).length > MAX_INTEREST_THOUGHTS_LENGTH);
    if (oversized) {
      setState(`Shorten the notes for ${oversized.title || "the untitled entry"} to fit the favourite character.`);
      return;
    }
    setSaving(true);
    setState(publish ? "Publishing…" : "Saving draft…");
    try {
      const result = await interestRequest<{ revision: number }>(listPath, { headers: headers(), method: "PUT", body: JSON.stringify({ entries, revision, publish }) });
      setDraft({ entries, revision: result.revision });
      setState(publish ? "Published." : "Draft saved.");
    } catch (error) { setState((error as Error).message); }
    finally { setSaving(false); }
  }

  return (
    <main className="portfolio-shell py-14">
      <h1 className="portfolio-title">Manage interests</h1>
      <fieldset disabled={saving || importing} className="mt-6 min-w-0">
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" onClick={() => setPreview(!preview)}>{preview ? "Back to editing" : "Preview"}</Button>
          <Button variant="outline" onClick={() => save(false)}>Save draft</Button>
          <Button onClick={() => save(true)}>Publish</Button>
          <Link href="/interests" className="portfolio-link px-2 text-sm">View published page</Link>
        </div>
        <p role="status" className="mt-3 min-h-6 text-sm text-muted">{state}</p>
        {preview ? <InterestContent entries={entries} /> : (
          <div className="mt-5 grid gap-6 lg:grid-cols-2">
            <div className="grid content-start gap-3">
              <label className="grid gap-1 text-sm">Category<select className="rounded-md border border-line bg-surface p-2" value={category} onChange={(e) => { setCategory(e.target.value as EditableCategory); setSelected(""); setRankLinks(""); }}>{editableCategories.map((kind) => <option key={kind} value={kind}>{labels[kind]}</option>)}</select></label>
              <Button variant="outline" disabled={full} onClick={add}>Add entry</Button>
              {full && <p className="text-sm text-muted">This list is at its entry limit.</p>}
              <details className="portfolio-card p-3">
                <summary className="cursor-pointer text-sm font-medium">Import ranking</summary>
                <label className="mt-3 grid gap-2 text-sm">
                  AniList links in rank order
                  <Textarea value={rankLinks} onChange={(event) => setRankLinks(event.target.value)} rows={4} maxLength={5000} />
                </label>
                <p className="mt-2 text-xs text-muted">Paste one link per line. Importing replaces the selected ranking in your draft.</p>
                <Button className="mt-3" variant="outline" disabled={!rankLinks.trim()} onClick={importRanking}>Import into draft</Button>
              </details>

              <ol className="grid gap-2">
                {visible.map((item, index) => (
                  <li key={item.id} draggable={!saving} onDragStart={(e) => { e.dataTransfer.effectAllowed = "move"; e.dataTransfer.setData("text/plain", item.id); setDragging(item.id); }} onDragEnd={() => setDragging("")} onDragOver={(e) => { if (dragging) e.preventDefault(); }} onDrop={(e) => { if (!dragging) return; e.preventDefault(); move(dragging, index); setDragging(""); }} className="portfolio-card flex flex-wrap items-center gap-2 p-2">
                    <Button variant={selected === item.id ? "secondary" : "ghost"} aria-pressed={selected === item.id} className="min-w-0 flex-1 justify-start truncate" onClick={() => setSelected(item.id)}>{`#${index + 1} `}{item.title || "Untitled entry"}</Button>
                    <Button size="sm" variant="ghost" disabled={index === 0} aria-label={`Move ${item.title || "entry"} up`} onClick={() => move(item.id, index - 1)}>↑</Button>
                    <Button size="sm" variant="ghost" disabled={index === visible.length - 1} aria-label={`Move ${item.title || "entry"} down`} onClick={() => move(item.id, index + 1)}>↓</Button>
                    <Button size="sm" variant="ghost" aria-label={`Remove ${item.title || "entry"}`} onClick={() => remove(item)}>Remove</Button>
                  </li>
                ))}
              </ol>
            </div>
            {entry && <Editor key={entry.id} entry={entry} change={(patch) => {
              setDraft((current) => current && ({ ...current, entries: current.entries.map((item) => item.id === entry.id ? { ...item, ...patch } : item) }));
              setState("Unsaved changes");
            }} />}
          </div>
        )}
      </fieldset>
    </main>
  );
}
