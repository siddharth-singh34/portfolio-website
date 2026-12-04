import { DurableObject } from "cloudflare:workers";
import { MAX_INTEREST_THOUGHTS_LENGTH, readInterestNotes, writeInterestNotes } from "../lib/interests.ts";
import favouriteCharacters from "./favourite-characters.json";
import recoveredInterests from "./recovered-interests.json";

const categories = new Set(["sport", "team", "athlete", "anime", "character", "manga"]);
const rankedCategories = ["anime", "character", "manga"];
const mediaPrefix = "data:image/webp;base64,";
const fieldLimits = { title: 200, sport: 80, facts: 2000, thoughts: 5000, image: 410000, source: 2048 };
const idPattern = /^[a-zA-Z0-9-]{1,64}$/;
const characterUpdateKey = "migration:favourite-characters:2026-12-04";
const characterPicks = new Map(Object.entries(favouriteCharacters));

function reply(body, status = 200) {
  return Response.json(body, { status, headers: { "Cache-Control": "no-store" } });
}

function invalid(detail) {
  throw new Error(detail);
}

function isHttps(value) {
  try {
    const url = new URL(value);
    return url.protocol === "https:" && !!url.hostname && !url.username && !url.password;
  } catch {
    return false;
  }
}

function validateImage(value) {
  if (!value) return;
  if (value.startsWith(mediaPrefix)) {
    const encoded = value.slice(mediaPrefix.length);
    const padding = encoded.endsWith("==") ? 2 : encoded.endsWith("=") ? 1 : 0;
    if (encoded.length % 4 !== 0 || encoded.length * 3 / 4 - padding > 300000 ||
        !/^[A-Za-z0-9+/]+={0,2}$/.test(encoded)) invalid("Upload a WebP image under 300 KB.");
    const header = atob(encoded.slice(0, 16));
    if (!header.startsWith("RIFF") || header.slice(8, 12) !== "WEBP") invalid("Invalid WebP image.");
  } else if (value.length > 2048 || !isHttps(value)) {
    invalid("Image URLs must use HTTPS and be under 2049 characters.");
  }
}

function validateUpdate(value) {
  if (!value || !Number.isSafeInteger(value.revision) || value.revision < 0 ||
      typeof value.publish !== "boolean" || !Array.isArray(value.entries) || value.entries.length > 80) {
    invalid("Invalid interests update.");
  }
  const entries = value.entries.map((entry) => {
    if (!entry || typeof entry.id !== "string" || !idPattern.test(entry.id) || !categories.has(entry.category)) {
      invalid("Invalid entry ID or category.");
    }
    const clean = { id: entry.id, category: entry.category };
    for (const [field, limit] of Object.entries(fieldLimits)) {
      const value = entry[field] ?? "";
      if (typeof value !== "string") invalid(`Invalid ${field}.`);
      const text = value.trim();
      if (text.length > limit && Array.from(text).length > limit) invalid(`${field} is too long.`);
      clean[field] = text;
    }
    if (!clean.title) invalid("Each entry needs a name.");
    if (clean.source && !isHttps(clean.source)) invalid("Source URLs must use HTTPS.");
    validateImage(clean.image);
    return clean;
  });

  if (new Set(entries.map((entry) => entry.id)).size !== entries.length) invalid("Entry IDs must be unique.");
  for (const category of rankedCategories) {
    if (entries.filter((entry) => entry.category === category).length > 10) invalid("Each ranking is limited to ten entries.");
  }
  const sports = entries.filter((entry) => entry.category === "sport").map((entry) => entry.title.toLowerCase());
  if (new Set(sports).size !== sports.length) invalid("Sport names must be unique.");
  if (entries.some((entry) => (entry.category === "team" || entry.category === "athlete") &&
      !sports.includes(entry.sport.toLowerCase()))) invalid("Every team and athlete must refer to an existing sport.");
  return { revision: value.revision, publish: value.publish, entries };
}

async function imageHash(image) {
  if (!image.startsWith(mediaPrefix)) return "";
  const bytes = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(image));
  return Array.from(new Uint8Array(bytes, 0, 8), (byte) => byte.toString(16).padStart(2, "0")).join("");
}

async function readEntries(storage, group) {
  const rows = await storage.list({ prefix: `${group}:` });
  return [...rows.values()].sort((a, b) => a.position - b.position);
}

async function replaceEntries(storage, group, rows) {
  const existing = await storage.list({ prefix: `${group}:` });
  const next = Object.fromEntries(rows.map((row) => [`${group}:${row.entry.id}`, row]));
  const removed = [...existing.keys()].filter((key) => !(key in next));
  if (removed.length) await storage.delete(removed);
  if (rows.length) await storage.put(next);
}

function withFavouriteCharacter(row) {
  const pick = characterPicks.get(row.entry.id);
  if (!pick) return row;
  const notes = readInterestNotes(row.entry.thoughts);
  const thoughts = writeInterestNotes({ ...notes, ...pick });
  if (thoughts === row.entry.thoughts ||
      (thoughts.length > MAX_INTEREST_THOUGHTS_LENGTH && Array.from(thoughts).length > MAX_INTEREST_THOUGHTS_LENGTH)) return row;
  return { ...row, entry: { ...row.entry, thoughts } };
}

export class InterestsStore extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    ctx.blockConcurrencyWhile(async () => {
      if (await ctx.storage.get(characterUpdateKey)) return;
      await ctx.storage.transaction(async (txn) => {
        const revision = await txn.get("revision");
        if (revision === undefined) {
          const rows = recoveredInterests.map((entry, position) => withFavouriteCharacter({ entry, position, hash: "" }));
          await replaceEntries(txn, "published", rows);
          await replaceEntries(txn, "draft", rows);
          await txn.put("revision", 0);
        } else {
          let changed = false;
          for (const group of ["published", "draft"]) {
            const rows = await txn.list({ prefix: `${group}:` });
            const updates = {};
            for (const [key, row] of rows) {
              const updated = withFavouriteCharacter(row);
              if (updated !== row) updates[key] = updated;
            }
            if (Object.keys(updates).length) {
              await txn.put(updates);
              changed = true;
            }
          }
          if (changed) await txn.put("revision", revision + 1);
        }
        await txn.put(characterUpdateKey, true);
      });
    });
  }

  async fetch(request) {
    const path = new URL(request.url).pathname;
    const storage = this.ctx.storage;
    if (path === "/api/interests" && request.method === "GET") {
      const rows = await readEntries(storage, "published");
      return reply(rows.map(({ entry, hash }) => hash
        ? { ...entry, image: `/api/interests/artwork/${entry.id}/${hash}` }
        : entry));
    }
    if (path.startsWith("/api/interests/artwork/") && request.method === "GET") {
      const [id, hash] = path.slice("/api/interests/artwork/".length).split("/");
      const row = await storage.get(`published:${id}`);
      if (!row?.hash || row.hash !== hash) return reply({ detail: "Artwork not found" }, 404);
      return new Response(Uint8Array.from(atob(row.entry.image.slice(mediaPrefix.length)), (byte) => byte.charCodeAt(0)), {
        headers: { "Content-Type": "image/webp", "Cache-Control": "public, max-age=3600", "X-Content-Type-Options": "nosniff" },
      });
    }
    // Only the same-worker route can reach this binding, after it verifies owner access.
    if (path === "/api/interests/editor" && request.method === "GET") {
      const snapshot = await storage.transaction(async (txn) => ({
        revision: await txn.get("revision"),
        entries: (await readEntries(txn, "draft")).map(({ entry }) => entry),
      }));
      return reply(snapshot);
    }
    if (path === "/api/interests/editor" && request.method === "PUT") {
      let update;
      try {
        update = validateUpdate(await request.json());
      } catch (error) {
        return reply({ detail: error instanceof SyntaxError ? "Invalid JSON." : error.message }, 422);
      }
      const rows = await Promise.all(update.entries.map(async (entry, position) => ({
        entry, position, hash: await imageHash(entry.image),
      })));
      const saved = await storage.transaction(async (txn) => {
        if (await txn.get("revision") !== update.revision) return false;
        await replaceEntries(txn, "draft", rows);
        if (update.publish) await replaceEntries(txn, "published", rows);
        await txn.put("revision", update.revision + 1);
        return true;
      });
      return saved
        ? reply({ revision: update.revision + 1 })
        : reply({ detail: "Another session saved changes. Reload before editing again." }, 409);
    }
    return reply({ detail: "Not found" }, 404);
  }
}
