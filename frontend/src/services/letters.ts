import type { DesignVariant } from "./designs";

export interface Letter {
  id: string;
  participant_name: string;
  content: string;
  design_variant: DesignVariant;
  created_at: string;
  updated_at: string;
}

export interface LetterInput {
  participant_name: string;
  content: string;
  design_variant: DesignVariant;
}

// Los mismos límites están en worker/src/routes/letters.ts
export const MAX_NAME = 60;
export const MAX_CONTENT = 5000;

const API_URL = (import.meta.env.VITE_API_URL ?? "http://localhost:8787").replace(/\/+$/, "");

export class ApiError extends Error {
  constructor(
    message: string,
    readonly status = 0,
  ) {
    super(message);
  }
}

async function request<T>(path: string, method = "GET", body?: object): Promise<T> {
  let response: Response;
  try {
    response = await fetch(`${API_URL}/api/letters${path}`, {
      method,
      headers: body ? { "Content-Type": "application/json" } : undefined,
      body: body ? JSON.stringify(body) : undefined,
      signal: AbortSignal.timeout(20_000),
    });
  } catch {
    throw new ApiError("No pudimos conectar con el buzón. Revisa tu conexión a internet e inténtalo de nuevo.");
  }
  if (response.status === 204) return undefined as T;

  const data = await response.json().catch(() => null);
  if (!response.ok || !data) {
    throw new ApiError(data?.error ?? "El buzón no respondió bien. Inténtalo de nuevo en un momento.", response.status);
  }
  return data as T;
}

export const lettersApi = {
  list: () => request<{ letters: Letter[] }>("").then((data) => data.letters),
  /** El id lo crea quien escribe: reintentar un envío nunca duplica la carta. */
  create: (id: string, input: LetterInput) =>
    request<{ letter: Letter }>("", "POST", { id, ...input }).then((data) => data.letter),
  update: (id: string, input: LetterInput) =>
    request<{ letter: Letter }>(`/${id}`, "PUT", input).then((data) => data.letter),
  remove: (id: string) => request<void>(`/${id}`, "DELETE"),
};
