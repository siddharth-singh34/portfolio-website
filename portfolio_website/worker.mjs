import openNext from "./.open-next/worker.js";
import { serveInterests } from "./worker/interests-api.mjs";

export { BucketCachePurge, DOQueueHandler, DOShardedTagCache } from "./.open-next/worker.js";
export { InterestsStore } from "./worker/interests-store.mjs";

const worker = {
  fetch(request, env, ctx) {
    const path = new URL(request.url).pathname;
    if (path === "/api/interests" || path.startsWith("/api/interests/")) {
      return serveInterests(request, env, path);
    }
    return openNext.fetch(request, env, ctx);
  },
};

export default worker;
