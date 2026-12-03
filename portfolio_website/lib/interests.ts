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

export function isRanked(category: Category) {
  return category === "anime" || category === "character" || category === "manga";
}

const api = process.env.NEXT_PUBLIC_API_URL ?? "https://portfolio-backend-o2f1.onrender.com";

export function artworkUrl(image: string) {
  return image.startsWith("/interests/artwork/") ? api + image : image;
}

export class InterestsRequestError extends Error {
  constructor(message: string, readonly status: number) {
    super(message);
  }
}

export async function interestRequest<T>(path: string, options?: RequestInit): Promise<T> {
  const response = await fetch(api + path, { cache: "no-store", ...options });
  if (!response.ok) {
    const error = await response.json().catch(() => null);
    const detail = typeof error?.detail === "string" ? error.detail : error?.detail?.[0]?.msg;
    throw new InterestsRequestError(detail ?? "Interests is unavailable. Please try again.", response.status);
  }
  return response.json();
}
