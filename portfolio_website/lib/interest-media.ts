import type { Category, Entry } from "./interests";

type SearchCategory = Extract<Category, "anime" | "manga" | "character">;
type Image = { large?: string };
type Media = { id: number; siteUrl: string; title: { english?: string; romaji?: string }; coverImage: Image; format?: string; seasonYear?: number; episodes?: number; volumes?: number };
type Character = {
  siteUrl: string;
  name?: { full?: string };
  image?: Image;
  media?: { nodes?: ({ title?: Media["title"] } | null)[] };
};
type Result = Pick<Entry, "title" | "image" | "facts" | "source">;
const cache = new Map<string, { expires: number; results: Result[] }>();
let retryAt = 0;

function mediaResult(row: Media): Result {
  return {
    title: row.title.english || row.title.romaji || "",
    source: row.siteUrl,
    image: row.coverImage?.large ?? "",
    facts: [row.format?.replaceAll("_", " "), row.seasonYear, row.episodes && row.episodes + " episodes", row.volumes && row.volumes + " volumes"].filter(Boolean).join(" · "),
  };
}

export async function importAniListRanking(category: "anime" | "manga", input: string) {
  const lines = input.trim().split(/\r?\n/).map((line) => line.trim()).filter(Boolean);
  const ids = lines.map((line) => Number(line.match(new RegExp(`^https://anilist\\.co/${category}/([1-9][0-9]*)(?:/[^?#]*)?/?$`))?.[1]));
  if (ids.length < 1 || ids.length > 10 || ids.some((id) => !Number.isSafeInteger(id) || id > 2147483647)) {
    throw new Error(`Paste one to ten AniList ${category} links, one per line.`);
  }
  if (new Set(ids).size !== ids.length) throw new Error("Each AniList link must appear only once.");
  const key = `ranking:${category}:${ids.join(",")}`;
  const cached = cache.get(key);
  if (cached && cached.expires > Date.now()) return cached.results;
  const body = await requestAniList(
    "query ($ids: [Int], $type: MediaType!) { Page(perPage: 10) { media(id_in: $ids, type: $type, isAdult: false) { id siteUrl title { english romaji } coverImage { large } format seasonYear episodes volumes } } }",
    { ids, type: category.toUpperCase() },
  );
  const found = new Map(body.media?.map((row) => [row.id, mediaResult(row)]));
  const results = ids.map((id) => {
    const result = found.get(id);
    if (!result?.title) throw new Error(`AniList could not match entry ${id} in this category.`);
    return result;
  });
  remember(key, results);
  return results;
}

function remember(key: string, results: Result[]) {
  if (cache.size >= 24) cache.clear();
  cache.set(key, { expires: Date.now() + 5 * 60 * 1000, results });
}

export async function searchAniList(category: SearchCategory, term: string) {
  const search = term.trim().slice(0, 100);
  if (search.length < 2) throw new Error("Enter at least two characters.");
  const key = category + ":" + search.toLowerCase();
  const cached = cache.get(key);
  if (cached && cached.expires > Date.now()) return cached.results;
  const query = category === "character"
    ? "query ($search: String!) { Page(perPage: 6) { characters(search: $search) { siteUrl name { full } image { large } media(perPage: 2, sort: POPULARITY_DESC) { nodes { title { english romaji } } } } } }"
    : "query ($search: String!, $type: MediaType!) { Page(perPage: 6) { media(search: $search, type: $type, isAdult: false) { siteUrl title { english romaji } coverImage { large } format seasonYear episodes volumes } } }";

  const page = await requestAniList(query, { search, ...(category === "character" ? {} : { type: category.toUpperCase() }) });
  const results = category === "character"
    ? (page.characters ?? []).map((row) => ({
      title: row.name?.full ?? "",
      source: row.siteUrl,
      image: row.image?.large ?? "",
      facts: [...new Set(row.media?.nodes?.map((item) => item?.title?.english || item?.title?.romaji).filter(Boolean))].join(" · "),
    }))
    : (page.media ?? []).map(mediaResult);
  remember(key, results);
  return results;
}

async function requestAniList(query: string, variables: Record<string, unknown>) {
  if (retryAt > Date.now()) throw new Error("AniList is rate-limiting requests. Try again in a moment.");
  const response = await fetch("https://graphql.anilist.co", {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify({ query, variables }),
    signal: AbortSignal.timeout(10000),
  }).catch(() => { throw new Error("AniList could not be reached. Manual entry is available."); });

  if (response.status === 429) {
    retryAt = Date.now() + (Number(response.headers.get("Retry-After")) || 60) * 1000;
    throw new Error("AniList is rate-limiting requests. Try again in a moment.");
  }
  if (!response.ok) throw new Error("AniList is unavailable. Manual entry is available.");
  const body: { data?: { Page?: { media?: Media[]; characters?: Character[] } }; errors?: unknown[] } = await response.json();
  if (body.errors?.length || !body.data?.Page) throw new Error("AniList could not complete this search.");
  return body.data.Page;
}

export async function optimizeUpload(file: File) {
  if (!/^image\/(jpeg|png|webp|gif|avif)$/.test(file.type) || file.size > 12_000_000) {
    throw new Error("Choose a JPEG, PNG, WebP, GIF or AVIF image under 12 MB.");
  }
  const image = await createImageBitmap(file);
  try {
    const scale = Math.min(1, 720 / Math.max(image.width, image.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(image.width * scale));
    canvas.height = Math.max(1, Math.round(image.height * scale));
    const context = canvas.getContext("2d");
    if (!context) throw new Error("Image processing is unavailable.");
    context.drawImage(image, 0, 0, canvas.width, canvas.height);
    for (const quality of [0.82, 0.65, 0.45]) {
      const data = canvas.toDataURL("image/webp", quality);
      if (data.startsWith("data:image/webp;base64,") && data.length < 400000) return data;
    }
    throw new Error("Image is too large after compression. Choose a smaller image.");
  } finally {
    image.close();
  }
}
