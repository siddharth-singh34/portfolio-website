export const categories = ["sport", "team", "athlete", "anime", "character", "manga"] as const;
export type Category = (typeof categories)[number];

export const labels: Record<Category, string> = {
  sport: "Sports", team: "Teams and clubs", athlete: "Athletes",
  anime: "Anime", character: "Anime characters", manga: "Manga",
};

export type Entry = {
  id: string;
  category: Category;
  title: string;
  sport: string;
  facts: string;
  thoughts: string;
  image: string;
  source: string;
};

export const MAX_INTEREST_THOUGHTS_LENGTH = 5000;
export const MAX_FAVOURITE_CHARACTER_LENGTH = 100;
export const MAX_CHARACTER_REASON_LENGTH = 600;

type InterestNotes = { character: string; characterImage: string; characterReason?: string; thoughts: string };

// Store favourite picks alongside notes while preserving compatibility with the deployed entries API.
const characterHeader = "portfolio:favourite-character:v1 ";
const portraitHeader = "portfolio:favourite-character:v2 ";

export function anilistCharacterImage(value: unknown) {
  if (typeof value !== "string" || value.length > 500) return "";
  try {
    const url = new URL(value);
    if (url.protocol === "https:" && !url.username && !url.password && !url.port &&
        (url.hostname === "s4.anilist.co" || url.hostname === "img.anili.st")) return url.href;
  } catch {
    // Missing and malformed portrait URLs use the text-only presentation.
  }
  return "";
}

export function readInterestNotes(value: string): InterestNotes {
  const header = value.startsWith(portraitHeader) ? portraitHeader : characterHeader;
  const lineEnd = value.indexOf("\n");
  if (value.startsWith(header)) {
    try {
      // The API trims the trailing newline when there are no personal notes.
      const record: unknown = JSON.parse(value.slice(header.length, lineEnd === -1 ? value.length : lineEnd));
      const thoughts = lineEnd === -1 ? "" : value.slice(lineEnd + 1);
      if (header === characterHeader && typeof record === "string") {
        return { character: record, characterImage: "", thoughts };
      }
      if (header === portraitHeader && record && typeof record === "object" &&
          "character" in record && typeof record.character === "string") {
        return {
          character: record.character,
          characterImage: anilistCharacterImage("image" in record ? record.image : null),
          ...("reason" in record && typeof record.reason === "string" ? { characterReason: record.reason } : {}),
          thoughts,
        };
      }
    } catch {
      // Keep unrecognised notes intact.
    }
  }
  return { character: "", characterImage: "", thoughts: value };
}

export function writeInterestNotes({ character, characterImage, characterReason, thoughts }: InterestNotes) {
  const name = character.trim();
  if (!name) return thoughts;
  const image = anilistCharacterImage(characterImage);
  const record = image || characterReason
    ? `${portraitHeader}${JSON.stringify({ character: name, image, ...(characterReason ? { reason: characterReason } : {}) })}`
    : `${characterHeader}${JSON.stringify(name)}`;
  return thoughts ? `${record}\n${thoughts}` : record;
}

export function isRanked(category: Category) {
  return category === "anime" || category === "character" || category === "manga";
}

export function artworkUrl(image: string) {
  return image.startsWith("/interests/artwork/") ? "/api" + image : image;
}

export class InterestsRequestError extends Error {
  constructor(message: string, readonly status: number) {
    super(message);
  }
}

export async function interestRequest<T>(path: string, options?: RequestInit): Promise<T> {
  const response = await fetch("/api" + path, { cache: "no-store", ...options });
  if (!response.ok) {
    const error = await response.json().catch(() => null);
    const detail = typeof error?.detail === "string" ? error.detail : error?.detail?.[0]?.msg;
    throw new InterestsRequestError(detail ?? "Interests is unavailable. Please try again.", response.status);
  }
  return response.json();
}
