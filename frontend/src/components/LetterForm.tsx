import { LoaderCircle, X } from "lucide-react";
import { useState, type FormEvent } from "react";
import type { DesignVariant } from "../services/designs";
import { MAX_CONTENT, MAX_NAME, type LetterInput } from "../services/letters";
import { DesignPicker } from "./DesignPicker";
import { Envelope } from "./Envelope";
import { LetterPaper } from "./LetterPaper";

const EXAMPLE = `Querido amigo secreto:

Esta Navidad me haría mucha ilusión recibir algo que pueda utilizar en mi día a día. Me gustan las cosas relacionadas con la tecnología, los accesorios y los pequeños detalles que se hacen con cariño.

¡Lo importante es compartir y disfrutar esta Navidad!`;

export interface FormValues {
  participant_name: string;
  content: string;
  design_variant: DesignVariant | null;
}

interface Props {
  mode: "new" | "edit";
  initial: FormValues;
  createdAt?: string;
  /** Problema de un intento anterior de colgar la carta. */
  failure?: string;
  onChange?: (values: FormValues) => void;
  onSubmit: (input: LetterInput) => void | Promise<void>;
  onCancel: () => void;
}

export function LetterForm({ mode, initial, createdAt, failure, onChange, onSubmit, onCancel }: Props) {
  const [values, setValues] = useState<FormValues>(() => ({
    participant_name: initial.participant_name,
    content: initial.content,
    design_variant: initial.design_variant,
  }));
  const [openedAt] = useState(() => new Date().toISOString());
  const [submitted, setSubmitted] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(failure ?? null);

  const missing = {
    participant_name: values.participant_name.trim() ? null : "Escribe tu nombre para firmar la carta.",
    content: values.content.trim() ? null : "Cuenta qué te gustaría recibir.",
    design_variant: values.design_variant ? null : "Elige uno de los seis diseños.",
  };
  const problem = (field: keyof FormValues) => (submitted ? missing[field] : null);

  const change = (patch: Partial<FormValues>) => {
    const next = { ...values, ...patch };
    setValues(next);
    onChange?.(next);
  };

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitted(true);
    const firstMissing = (Object.keys(missing) as (keyof FormValues)[]).find((field) => missing[field]);
    if (firstMissing || !values.design_variant) {
      const field = event.currentTarget.querySelector<HTMLElement>(`[name="${firstMissing}"]`);
      field?.focus({ preventScroll: true });
      (field?.closest("fieldset") ?? field)?.scrollIntoView({ block: "center", behavior: "smooth" });
      return;
    }
    setSaving(true);
    setError(null);
    try {
      await onSubmit({ ...values, design_variant: values.design_variant });
    } catch (cause) {
      setError((cause as Error).message);
      setSaving(false);
    }
  };

  return (
    <form className="compose" onSubmit={submit} noValidate>
      <div className="flex items-start justify-between gap-3 px-5 pt-5 pb-3 sm:px-8 sm:pt-6">
        <h2 className="font-title text-[1.75rem] leading-tight text-red-deep">
          {mode === "edit" ? "Editar la carta" : "Escribir mi carta"}
        </h2>
        <button type="button" className="icon-button -mt-1 -mr-2" onClick={onCancel} aria-label="Cerrar sin guardar">
          <X size={22} aria-hidden="true" />
        </button>
      </div>

      <div className="compose__fields px-5 pt-1 pb-7 sm:px-8">
        <div>
          <label htmlFor="participant_name" className="field-label">
            Nombre del participante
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
            aria-invalid={!!problem("participant_name")}
            aria-describedby={problem("participant_name") ? "name-error" : undefined}
          />
          {problem("participant_name") && (
            <p id="name-error" className="field-error">
              {problem("participant_name")}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="content" className="field-label">
            Mi carta de Navidad
          </label>
          <textarea
            id="content"
            name="content"
            className="field field--letter"
            rows={10}
            value={values.content}
            onChange={(event) => change({ content: event.target.value })}
            placeholder={EXAMPLE}
            maxLength={MAX_CONTENT}
            autoCapitalize="sentences"
            aria-required="true"
            aria-invalid={!!problem("content")}
            aria-describedby={problem("content") ? "content-error" : undefined}
          />
          {problem("content") && (
            <p id="content-error" className="field-error">
              {problem("content")}
            </p>
          )}
          {!values.content && (
            <button type="button" className="text-button" onClick={() => change({ content: EXAMPLE })}>
              Empezar con este ejemplo
            </button>
          )}
          {values.content.length > MAX_CONTENT * 0.8 && (
            <p className="mt-1 text-right text-ink-soft tabular-nums">
              {values.content.length} de {MAX_CONTENT} caracteres
            </p>
          )}
        </div>

        <DesignPicker
          value={values.design_variant}
          error={problem("design_variant")}
          onChange={(design_variant) => change({ design_variant })}
        />

        <section aria-label="Vista previa de la carta">
          <h3 className="field-label">Así quedará</h3>
          {values.design_variant ? (
            <div className="preview">
              <div className="preview__closed">
                <Envelope design={values.design_variant} />
                <span className="hanging__tag">
                  <span>{values.participant_name.trim() || "Tu nombre"}</span>
                </span>
              </div>
              <LetterPaper
                letter={{
                  participant_name: values.participant_name.trim() || "Tu nombre",
                  content: values.content.trim() || "Aquí aparecerá lo que escribas.",
                  design_variant: values.design_variant,
                  created_at: createdAt ?? openedAt,
                }}
              />
            </div>
          ) : (
            <p className="text-ink-soft">Elige un diseño para ver tu sobre y tu carta terminados.</p>
          )}
        </section>
      </div>

      <div className="compose__actions px-5 pt-3 sm:px-8">
        {error && (
          <p role="alert" className="field-error basis-full">
            {error} {mode === "new" && "Tu carta sigue aquí."}
          </p>
        )}
        <button type="button" className="button button--plain" onClick={onCancel} disabled={saving}>
          Cancelar
        </button>
        <button type="submit" className="button button--primary grow sm:grow-0" disabled={saving}>
          {saving && <LoaderCircle size={18} className="animate-spin" aria-hidden="true" />}
          {saving ? "Guardando…" : mode === "edit" ? "Guardar cambios" : "Colgar mi carta"}
        </button>
      </div>
    </form>
  );
}
