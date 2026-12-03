import type { Category, Entry } from "./interests";

type SearchCategory = Extract<Category, "anime" | "manga" | "character">;
type Image = { large?: string };
type Media = { siteUrl: string; title: { english?: string; romaji?: string }; coverImage: Image; format?: string; seasonYear?: number; episodes?: number; volumes?: number };
type Character = { siteUrl: string; name: { full: string }; image: Image };
type Result = Pick<Entry, "title" | "image" | "facts" | "source">;
const cache = new Map<string, { expires: number; results: Result[] }>();
let retryAt = 0;

export async function searchAniList(category: SearchCategory, term: string) {
  const search = term.trim().slice(0, 100);
  if (search.length < 2) throw new Error("Enter at least two characters.");
  const key = category + ":" + search.toLowerCase();
  const cached = cache.get(key);
  if (cached && cached.expires > Date.now()) return cached.results;
  if (retryAt > Date.now()) throw new Error("AniList is rate-limiting requests. Try again in a moment.");

  const query = category === "character"
    ? "query ($search: String!) { Page(perPage: 6) { characters(search: $search) { siteUrl name { full } image { large } } } }"
    : "query ($search: String!, $type: MediaType!) { Page(perPage: 6) { media(search: $search, type: $type, isAdult: false) { siteUrl title { english romaji } coverImage { large } format seasonYear episodes volumes } } }";

  const response = await fetch("https://graphql.anilist.co", {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify({ query, variables: { search, ...(category === "character" ? {} : { type: category.toUpperCase() }) } }),
    signal: AbortSignal.timeout(10000),
  }).catch(() => { throw new Error("AniList could not be reached. Manual entry is available."); });

  if (response.status === 429) {
    retryAt = Date.now() + (Number(response.headers.get("Retry-After")) || 60) * 1000;
    throw new Error("AniList is rate-limiting requests. Try again in a moment.");
  }
  if (!response.ok) throw new Error("AniList is unavailable. Manual entry is available.");
  const body: { data?: { Page?: { media?: Media[]; characters?: Character[] } }; errors?: unknown[] } = await response.json();
  if (body.errors?.length || !body.data?.Page) throw new Error("AniList could not complete this search.");
  const results = category === "character"
    ? (body.data.Page.characters ?? []).map((row) => ({ title: row.name.full, source: row.siteUrl, image: row.image?.large ?? "", facts: "" }))
    : (body.data.Page.media ?? []).map((row) => ({
        title: row.title.english || row.title.romaji || "",
        source: row.siteUrl,
        image: row.coverImage?.large ?? "",
        facts: [row.format?.replaceAll("_", " "), row.seasonYear, row.episodes && row.episodes + " episodes", row.volumes && row.volumes + " volumes"].filter(Boolean).join(" · "),
      }));
  if (cache.size >= 24) cache.clear();
  cache.set(key, { expires: Date.now() + 5 * 60 * 1000, results });
  return results;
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
