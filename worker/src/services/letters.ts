export const DESIGN_VARIANTS = ["dorado", "pino", "sobre", "pergamino", "estrellas"] as const;
export type DesignVariant = (typeof DESIGN_VARIANTS)[number];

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
}

export async function listLetters(db: D1Database): Promise<Letter[]> {
  const { results } = await db.prepare("SELECT * FROM letters ORDER BY created_at DESC, id").all<Letter>();
  return results;
}

export function getLetter(db: D1Database, id: string): Promise<Letter | null> {
  return db.prepare("SELECT * FROM letters WHERE id = ?").bind(id).first<Letter>();
}

/** Asigna el estilo menos usado, para que el buzón se mantenga variado. */
async function nextVariant(db: D1Database): Promise<DesignVariant> {
  const { results } = await db
    .prepare("SELECT design_variant, COUNT(*) AS total FROM letters GROUP BY design_variant")
    .all<{ design_variant: string; total: number }>();
  const used = new Map(results.map((row) => [row.design_variant, row.total]));
  return DESIGN_VARIANTS.reduce((best, variant) =>
    (used.get(variant) ?? 0) < (used.get(best) ?? 0) ? variant : best,
  );
}

export async function createLetter(db: D1Database, input: LetterInput): Promise<Letter> {
  const now = new Date().toISOString();
  const letter: Letter = {
    id: crypto.randomUUID(),
    ...input,
    design_variant: await nextVariant(db),
    created_at: now,
    updated_at: now,
  };
  await db
    .prepare(
      "INSERT INTO letters (id, participant_name, content, design_variant, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?)",
    )
    .bind(
      letter.id,
      letter.participant_name,
      letter.content,
      letter.design_variant,
      letter.created_at,
      letter.updated_at,
    )
    .run();
  return letter;
}

export function updateLetter(db: D1Database, id: string, input: LetterInput): Promise<Letter | null> {
  return db
    .prepare("UPDATE letters SET participant_name = ?, content = ?, updated_at = ? WHERE id = ? RETURNING *")
    .bind(input.participant_name, input.content, new Date().toISOString(), id)
    .first<Letter>();
}

export async function deleteLetter(db: D1Database, id: string): Promise<boolean> {
  const { meta } = await db.prepare("DELETE FROM letters WHERE id = ?").bind(id).run();
  return meta.changes > 0;
}
