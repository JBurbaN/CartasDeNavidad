import { LoaderCircle } from "lucide-react";
import { useState } from "react";

interface Props {
  name: string;
  onConfirm: () => Promise<void>;
  onCancel: () => void;
}

export function DeleteConfirm({ name, onConfirm, onCancel }: Props) {
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const confirm = async () => {
    setDeleting(true);
    setError(null);
    try {
      await onConfirm();
    } catch (cause) {
      setError((cause as Error).message);
      setDeleting(false);
    }
  };

  return (
    <div className="p-6 sm:p-7">
      <h2 className="font-title text-2xl leading-tight wrap-anywhere text-red-deep">¿Eliminar la carta de {name}?</h2>
      <p className="mt-2 text-lg">Saldrá del árbol para toda la familia y no se podrá recuperar.</p>
      {error && (
        <p role="alert" className="field-error">
          {error}
        </p>
      )}
      <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
        <button type="button" className="button button--plain" onClick={onCancel} disabled={deleting}>
          Conservar la carta
        </button>
        <button type="button" className="button button--primary" onClick={confirm} disabled={deleting}>
          {deleting && <LoaderCircle size={18} className="animate-spin" aria-hidden="true" />}
          {deleting ? "Eliminando…" : "Eliminar la carta"}
        </button>
      </div>
    </div>
  );
}
