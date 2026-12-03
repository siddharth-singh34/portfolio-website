import type { MetadataRoute } from "next";

const portfolioOrigin = "https://portfolio-website.siddharth-singh341710.workers.dev";

export default function sitemap(): MetadataRoute.Sitemap {
  return ["", "/projects", "/education", "/skills", "/volunteering", "/interests", "/blogs", "/contact"]
    .map((path) => ({ url: new URL(path || "/", portfolioOrigin).href }));
}
