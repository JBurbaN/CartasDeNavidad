import { useCallback, useEffect, useState } from "react";
import { ApiError, lettersApi, type Letter, type LetterInput } from "../services/letters";

export function useLetters() {
  const [letters, setLetters] = useState<Letter[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  const reload = useCallback(async () => {
    try {
      setLetters(await lettersApi.list());
      setError(null);
    } catch (cause) {
      setError((cause as Error).message);
    }
  }, []);

  // Carga inicial, y de nuevo cada vez que alguien vuelve a la pestaña.
  useEffect(() => {
    void reload();
    const onVisible = () => {
      if (document.visibilityState === "visible") void reload();
    };
    document.addEventListener("visibilitychange", onVisible);
    return () => document.removeEventListener("visibilitychange", onVisible);
  }, [reload]);

  const put = (saved: Letter) =>
    setLetters((current) => [saved, ...(current ?? []).filter((letter) => letter.id !== saved.id)]);

  const create = async (id: string, input: LetterInput) => put(await lettersApi.create(id, input));

  const update = async (id: string, input: LetterInput) => {
    const saved = await lettersApi.update(id, input);
    setLetters((current) => (current ?? []).map((letter) => (letter.id === id ? saved : letter)));
  };

  /** Borra en el servidor. La carta sigue en pantalla hasta llamar a `forget`, para poder animar su salida. */
  const remove = async (id: string) => {
    try {
      await lettersApi.remove(id);
    } catch (cause) {
      // Si otra persona ya la eliminó, el resultado es el mismo.
      if (!(cause instanceof ApiError && cause.status === 404)) throw cause;
    }
  };

  const forget = (id: string) => setLetters((current) => (current ?? []).filter((letter) => letter.id !== id));

  return { letters, error, reload, create, update, remove, forget };
}
