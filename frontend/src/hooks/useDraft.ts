import { useState } from "react";
import { isDesign, type DesignVariant } from "../services/designs";

export interface Draft {
  id: string;
  participant_name: string;
  content: string;
  design_variant: DesignVariant | null;
}

const KEY = "cartas-de-navidad:borrador";

const empty = (): Draft => ({ id: newId(), participant_name: "", content: "", design_variant: null });

function newId(): string {
  return crypto.randomUUID();
}

function read(): Draft {
  const draft = empty();
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) ?? "{}");
    return {
      id: typeof saved.id === "string" ? saved.id : draft.id,
      participant_name: saved.participant_name ?? "",
      content: saved.content ?? "",
      design_variant: isDesign(saved.design_variant) ? saved.design_variant : null,
    };
  } catch {
    return draft;
  }
}

/** Carta nueva a medio escribir. Sobrevive a cerrar el formulario o la pestaña. */
export function useDraft() {
  const [draft, setDraft] = useState(read);

  const store = (next: Draft | null) => {
    setDraft(next ?? empty());
    try {
      if (next) localStorage.setItem(KEY, JSON.stringify(next));
      else localStorage.removeItem(KEY);
    } catch {
      // Sin almacenamiento (modo privado) el borrador vive mientras la página esté abierta.
    }
  };

  return { draft, saveDraft: store, clearDraft: () => store(null) };
}
