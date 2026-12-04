const editorPath = "/api/interests/editor";
const defaultAuthBackend = "https://portfolio-backend-o2f1.onrender.com";

function failure(detail, status) {
  return Response.json({ detail }, { status, headers: { "Cache-Control": "no-store" } });
}

async function ownerAccess(request, authBackend) {
  const authorization = request.headers.get("authorization") ?? "";
  if (!/^Bearer [a-f0-9]{64}$/.test(authorization)) return failure("Not authorized", 401);

  // Render derives the existing owner token from the password. Reject the known development defaults.
  const defaults = await Promise.all(["", "changeme"].map(async (password) => {
    const bytes = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(`portfolio-token:${password}`));
    return Array.from(new Uint8Array(bytes), (byte) => byte.toString(16).padStart(2, "0")).join("");
  }));
  if (defaults.includes(authorization.slice(7))) return failure("Not authorized", 401);

  try {
    const response = await fetch(new URL("/admin/interests", authBackend), {
      headers: { authorization }, redirect: "error", signal: AbortSignal.timeout(75000),
    });
    if (response.ok && response.headers.get("content-type")?.includes("application/json")) {
      const data = await response.json();
      if (Array.isArray(data?.entries) && Number.isSafeInteger(data.revision)) return null;
    } else {
      await response.body?.cancel();
    }
    if (response.status === 401 || response.status === 403) return failure("Not authorized", 401);
  } catch {
    // The public rankings can still load while the owner sign-in service is unavailable.
  }
  return failure("Couldn’t verify your sign-in. Please try again.", 503);
}

export async function serveInterests(request, env, path) {
  const method = request.method;
  if (path === editorPath && (method === "GET" || method === "PUT")) {
    const denied = await ownerAccess(request, env.NEXT_PUBLIC_API_URL ?? defaultAuthBackend);
    if (denied) return denied;
  } else if (method !== "GET" ||
      (path !== "/api/interests" && !/^\/api\/interests\/artwork\/[a-zA-Z0-9-]{1,64}\/[a-f0-9]{16}$/.test(path))) {
    return failure("Not found", 404);
  }

  try {
    return await env.INTERESTS_STORE.getByName("portfolio").fetch(request);
  } catch (error) {
    console.error("Interests storage request failed", error);
    return failure("Interests storage is temporarily unavailable.", 503);
  }
}
