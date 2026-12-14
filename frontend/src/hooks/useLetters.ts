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

  const save = async (input: LetterInput, id?: string) => {
    const saved = id ? await lettersApi.update(id, input) : await lettersApi.create(input);
    setLetters((current) =>
      id ? (current ?? []).map((letter) => (letter.id === id ? saved : letter)) : [saved, ...(current ?? [])],
    );
    void reload();
  };

  const remove = async (id: string) => {
    try {
      await lettersApi.remove(id);
    } catch (cause) {
      // Si otra persona ya la eliminó, el resultado es el mismo.
      if (!(cause instanceof ApiError && cause.status === 404)) throw cause;
    }
    setLetters((current) => (current ?? []).filter((letter) => letter.id !== id));
    void reload();
  };

  return { letters, error, reload, save, remove };
}
