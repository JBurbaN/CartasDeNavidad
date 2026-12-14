import { Pencil, Trash2 } from "lucide-react";
import { useLayoutEffect, useRef, type ReactNode } from "react";
import type { Letter } from "../services/letters";
import { LetterPaper } from "./LetterPaper";

interface ActionsProps {
  name: string;
  onEdit: () => void;
  onDelete: () => void;
}

export function LetterActions({ name, onEdit, onDelete }: ActionsProps) {
  return (
    <div className="flex justify-end gap-1">
      <button type="button" className="quiet-button" onClick={onEdit} aria-label={`Editar la carta de ${name}`}>
        <Pencil size={16} aria-hidden="true" /> Editar
      </button>
      <button type="button" className="quiet-button" onClick={onDelete} aria-label={`Eliminar la carta de ${name}`}>
        <Trash2 size={16} aria-hidden="true" /> Eliminar
      </button>
    </div>
  );
}

/** Ocupa en la cuadrícula tantas filas de 1px como mida la carta: crecen sin dejar huecos. */
function GridItem({ index, children }: { index: number; children: ReactNode }) {
  const item = useRef<HTMLLIElement>(null);
  const inner = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const measure = () => {
      if (item.current && inner.current) item.current.style.gridRowEnd = `span ${inner.current.offsetHeight}`;
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(inner.current!);
    return () => observer.disconnect();
  }, []);

  return (
    <li ref={item} className="min-w-0">
      <div ref={inner} className="letter-arrives pb-7" style={{ animationDelay: `${Math.min(index, 8) * 60}ms` }}>
        {children}
      </div>
    </li>
  );
}

interface GridProps {
  letters: Letter[];
  onOpen: (letter: Letter) => void;
  onEdit: (letter: Letter) => void;
  onDelete: (letter: Letter) => void;
}

export function LetterGrid({ letters, onOpen, onEdit, onDelete }: GridProps) {
  return (
    <ul className="letter-grid">
      {letters.map((letter, index) => (
        <GridItem key={letter.id} index={index}>
          <div className="letter-card">
            <LetterPaper letter={letter} />
            <button
              type="button"
              className="letter-card__open"
              onClick={() => onOpen(letter)}
              aria-label={`Abrir la carta de ${letter.participant_name}`}
            />
          </div>
          <LetterActions
            name={letter.participant_name}
            onEdit={() => onEdit(letter)}
            onDelete={() => onDelete(letter)}
          />
        </GridItem>
      ))}
    </ul>
  );
}
