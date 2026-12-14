import { HttpError } from "./http";
import { handleLetters } from "./routes/letters";

function corsHeaders(request: Request, env: Env): Record<string, string> {
  const origin = request.headers.get("Origin");
  const allowed = env.ALLOWED_ORIGINS.split(",").map((value) => value.trim());
  const headers: Record<string, string> = { Vary: "Origin" };
  if (origin && allowed.includes(origin)) {
    headers["Access-Control-Allow-Origin"] = origin;
    headers["Access-Control-Allow-Methods"] = "GET, POST, PUT, DELETE, OPTIONS";
    headers["Access-Control-Allow-Headers"] = "Content-Type";
    headers["Access-Control-Max-Age"] = "86400";
  }
  return headers;
}

async function route(request: Request, env: Env): Promise<Response> {
  const path = new URL(request.url).pathname.replace(/\/+$/, "");
  if (path === "/api/health") {
    await env.DB.prepare("SELECT 1 FROM letters LIMIT 1").run();
    return Response.json({ status: "ok" });
  }
  const match = path.match(/^\/api\/letters(?:\/([\w-]+))?$/);
  if (match) return handleLetters(request, env.DB, match[1]);
  throw new HttpError(404, "Ruta no encontrada.");
}

export default {
  async fetch(request, env): Promise<Response> {
    let response: Response;
    if (request.method === "OPTIONS") {
      response = new Response(null, { status: 204 });
    } else {
      try {
        response = await route(request, env);
      } catch (error) {
        if (error instanceof HttpError) {
          response = Response.json({ error: error.message }, { status: error.status });
        } else {
          console.error(error);
          response = Response.json(
            { error: "Algo falló en el buzón. Inténtalo de nuevo en un momento." },
            { status: 500 },
          );
        }
      }
      response.headers.set("Cache-Control", "no-store");
    }
    for (const [key, value] of Object.entries(corsHeaders(request, env))) response.headers.set(key, value);
    return response;
  },
} satisfies ExportedHandler<Env>;
