import { LoaderCircle, X } from "lucide-react";
import { useState, type FormEvent } from "react";
import { MAX_CONTENT, MAX_NAME, type Letter, type LetterInput } from "../services/letters";

const EXAMPLE = `Querido amigo secreto:

Esta Navidad me haría mucha ilusión recibir algo que pueda utilizar en mi día a día. Me gustan las cosas relacionadas con la tecnología, los accesorios y los pequeños detalles que se hacen con cariño.

¡Lo importante es compartir y disfrutar esta Navidad!`;

const DRAFT_KEY = "cartas-de-navidad:borrador";

function readDraft(): LetterInput {
  try {
    const draft = JSON.parse(localStorage.getItem(DRAFT_KEY) ?? "{}");
    return { participant_name: draft.participant_name ?? "", content: draft.content ?? "" };
  } catch {
    return { participant_name: "", content: "" };
  }
}

function writeDraft(draft: LetterInput | null) {
  try {
    if (draft && (draft.participant_name || draft.content)) localStorage.setItem(DRAFT_KEY, JSON.stringify(draft));
    else localStorage.removeItem(DRAFT_KEY);
  } catch {
    // Sin almacenamiento (modo privado) simplemente no hay borrador.
  }
}

interface Props {
  letter?: Letter;
  onSave: (input: LetterInput) => Promise<void>;
  onCancel: () => void;
}

export function LetterForm({ letter, onSave, onCancel }: Props) {
  const [values, setValues] = useState<LetterInput>(() =>
    letter ? { participant_name: letter.participant_name, content: letter.content } : readDraft(),
  );
  const [submitted, setSubmitted] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const nameError = submitted && !values.participant_name.trim() ? "Escribe tu nombre para firmar la carta." : null;
  const contentError = submitted && !values.content.trim() ? "Cuenta qué te gustaría recibir." : null;

  const change = (patch: Partial<LetterInput>) => {
    const next = { ...values, ...patch };
    setValues(next);
    // Si el celular cierra la pestaña a mitad de la carta, no se pierde lo escrito.
    if (!letter) writeDraft(next);
  };

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitted(true);
    if (!values.participant_name.trim() || !values.content.trim()) {
      const field = values.participant_name.trim() ? "content" : "participant_name";
      (event.currentTarget.elements.namedItem(field) as HTMLElement).focus();
      return;
    }
    setSaving(true);
    setError(null);
    try {
      await onSave(values);
      if (!letter) writeDraft(null);
    } catch (cause) {
      setError((cause as Error).message);
      setSaving(false);
    }
  };

  return (
    <form className="compose" onSubmit={submit} noValidate>
      <div className="flex items-start justify-between gap-3 px-5 pt-5 sm:px-8 sm:pt-7">
        <h2 className="font-title text-[1.75rem] leading-tight text-red-deep">
          {letter ? "Editar la carta" : "Escribir mi carta"}
        </h2>
        <button type="button" className="icon-button -mt-1 -mr-2" onClick={onCancel} aria-label="Cerrar sin guardar">
          <X size={22} aria-hidden="true" />
        </button>
      </div>

      <div className="compose__fields px-5 pt-4 pb-5 sm:px-8">
        <div>
          <label htmlFor="participant_name" className="field-label">
            Nombre del integrante
          </label>
          <input
            id="participant_name"
            name="participant_name"
            className="field"
            value={values.participant_name}
            onChange={(event) => change({ participant_name: event.target.value })}
            maxLength={MAX_NAME}
            autoComplete="given-name"
            autoCapitalize="words"
            enterKeyHint="next"
            aria-required="true"
            aria-invalid={!!nameError}
            aria-describedby={nameError ? "name-error" : undefined}
          />
          {nameError && (
            <p id="name-error" className="field-error">
              {nameError}
            </p>
          )}
        </div>

        <div className="flex grow flex-col">
          <label htmlFor="content" className="field-label">
            Mi carta de Navidad
          </label>
          <textarea
            id="content"
            name="content"
            className="field field--letter"
            value={values.content}
            onChange={(event) => change({ content: event.target.value })}
            placeholder={EXAMPLE}
            maxLength={MAX_CONTENT}
            autoCapitalize="sentences"
            aria-required="true"
            aria-invalid={!!contentError}
            aria-describedby={contentError ? "content-error" : undefined}
          />
          {contentError && (
            <p id="content-error" className="field-error">
              {contentError}
            </p>
          )}
          <div className="flex min-h-11 items-center justify-between gap-3 text-ink-soft">
            {!values.content && (
              <button type="button" className="text-button" onClick={() => change({ content: EXAMPLE })}>
                Empezar con este ejemplo
              </button>
            )}
            {values.content.length > MAX_CONTENT * 0.8 && (
              <span className="ml-auto tabular-nums">
                {values.content.length} de {MAX_CONTENT} caracteres
              </span>
            )}
          </div>
        </div>
      </div>

      <div className="compose__actions px-5 pt-3 sm:px-8">
        {error && (
          <p role="alert" className="field-error basis-full">
            {error}
          </p>
        )}
        <button type="button" className="button button--plain" onClick={onCancel} disabled={saving}>
          Cancelar
        </button>
        <button type="submit" className="button button--primary grow sm:grow-0" disabled={saving}>
          {saving && <LoaderCircle size={18} className="animate-spin" aria-hidden="true" />}
          {saving ? "Guardando…" : letter ? "Guardar cambios" : "Guardar mi carta"}
        </button>
      </div>
    </form>
  );
}
