import { HttpError, NOT_FOUND } from "../http";
import {
  createLetter,
  deleteLetter,
  getLetter,
  listLetters,
  updateLetter,
  type LetterInput,
} from "../services/letters";

// Los mismos límites están en frontend/src/services/letters.ts
const MAX_NAME = 60;
const MAX_CONTENT = 5000;
const MAX_BODY_BYTES = 64 * 1024;

async function readInput(request: Request): Promise<LetterInput> {
  if (!request.headers.get("Content-Type")?.includes("application/json")) {
    throw new HttpError(415, "La carta debe enviarse en formato JSON.");
  }
  if (Number(request.headers.get("Content-Length") ?? 0) > MAX_BODY_BYTES) {
    throw new HttpError(413, "La carta es demasiado larga.");
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    throw new HttpError(400, "No pudimos leer la carta. Inténtalo de nuevo.");
  }

  const { participant_name, content } = (body ?? {}) as Record<string, unknown>;
  const name = typeof participant_name === "string" ? participant_name.trim().replace(/\s+/g, " ") : "";
  const text = typeof content === "string" ? content.replace(/\r\n?/g, "\n").trim() : "";

  if (!name) throw new HttpError(400, "Escribe tu nombre para firmar la carta.");
  if (!text) throw new HttpError(400, "Cuenta qué te gustaría recibir antes de guardar.");
  if (name.length > MAX_NAME) throw new HttpError(400, `El nombre puede tener hasta ${MAX_NAME} caracteres.`);
  if (text.length > MAX_CONTENT) throw new HttpError(400, `La carta puede tener hasta ${MAX_CONTENT} caracteres.`);

  return { participant_name: name, content: text };
}

export async function handleLetters(request: Request, db: D1Database, id?: string): Promise<Response> {
  if (!id) {
    if (request.method === "GET") return Response.json({ letters: await listLetters(db) });
    if (request.method === "POST") {
      return Response.json({ letter: await createLetter(db, await readInput(request)) }, { status: 201 });
    }
    throw new HttpError(405, "Método no permitido.");
  }

  if (request.method === "GET") {
    const letter = await getLetter(db, id);
    if (!letter) throw new HttpError(404, NOT_FOUND);
    return Response.json({ letter });
  }
  if (request.method === "PUT") {
    const letter = await updateLetter(db, id, await readInput(request));
    if (!letter) throw new HttpError(404, NOT_FOUND);
    return Response.json({ letter });
  }
  if (request.method === "DELETE") {
    if (!(await deleteLetter(db, id))) throw new HttpError(404, NOT_FOUND);
    return new Response(null, { status: 204 });
  }
  throw new HttpError(405, "Método no permitido.");
}
