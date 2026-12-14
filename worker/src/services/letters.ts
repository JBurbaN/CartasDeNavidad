export const DESIGN_VARIANTS = [
  "classic-gold",
  "enchanted-forest",
  "christmas-eve",
  "magical-parchment",
  "christmas-dream",
  "winter-sparkle",
] as const;
export type DesignVariant = (typeof DESIGN_VARIANTS)[number];

/** Diseños de la primera versión. Se traducen al leer; las filas guardadas no se tocan. */
const LEGACY_DESIGNS: Record<string, DesignVariant> = {
  dorado: "classic-gold",
  pino: "enchanted-forest",
  sobre: "christmas-eve",
  pergamino: "magical-parchment",
  estrellas: "christmas-dream",
};

export interface Letter {
  id: string;
  participant_name: string;
  content: string;
  design_variant: DesignVariant;
  created_at: string;
  updated_at: string;
}

type LetterRow = Omit<Letter, "design_variant"> & { design_variant: string };

export interface LetterInput {
  participant_name: string;
  content: string;
  /** Si falta (pestañas con la versión anterior), se usa el actual o el clásico. */
  design_variant?: DesignVariant;
}

export function isDesignVariant(value: unknown): value is DesignVariant {
  return (DESIGN_VARIANTS as readonly unknown[]).includes(value);
}

function toLetter(row: LetterRow): Letter {
  const stored = row.design_variant;
  return { ...row, design_variant: isDesignVariant(stored) ? stored : (LEGACY_DESIGNS[stored] ?? "classic-gold") };
}

export async function listLetters(db: D1Database): Promise<Letter[]> {
  const { results } = await db.prepare("SELECT * FROM letters ORDER BY created_at DESC, id").all<LetterRow>();
  return results.map(toLetter);
}

export async function getLetter(db: D1Database, id: string): Promise<Letter | null> {
  const row = await db.prepare("SELECT * FROM letters WHERE id = ?").bind(id).first<LetterRow>();
  return row && toLetter(row);
}

/**
 * El identificador lo propone quien escribe. Si la conexión se corta después de
 * guardar y la persona reintenta, se actualiza la misma carta en vez de duplicarla.
 */
export async function createLetter(db: D1Database, input: LetterInput, id: string): Promise<Letter> {
  const now = new Date().toISOString();
  const row = await db
    .prepare(
      `INSERT INTO letters (id, participant_name, content, design_variant, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?)
       ON CONFLICT (id) DO UPDATE SET
         participant_name = excluded.participant_name,
         content = excluded.content,
         design_variant = excluded.design_variant,
         updated_at = excluded.updated_at
       RETURNING *`,
    )
    .bind(id, input.participant_name, input.content, input.design_variant ?? "classic-gold", now, now)
    .first<LetterRow>();
  return toLetter(row!);
}

export async function updateLetter(db: D1Database, id: string, input: LetterInput): Promise<Letter | null> {
  const row = await db
    .prepare(
      `UPDATE letters
       SET participant_name = ?, content = ?, design_variant = COALESCE(?, design_variant), updated_at = ?
       WHERE id = ? RETURNING *`,
    )
    .bind(input.participant_name, input.content, input.design_variant ?? null, new Date().toISOString(), id)
    .first<LetterRow>();
  return row && toLetter(row);
}

export async function deleteLetter(db: D1Database, id: string): Promise<boolean> {
  const { meta } = await db.prepare("DELETE FROM letters WHERE id = ?").bind(id).run();
  return meta.changes > 0;
}
