import { Pencil, Trash2, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import type { Letter } from "../services/letters";
import { Envelope } from "./Envelope";
import { LetterPaper } from "./LetterPaper";
import { Modal } from "./Modal";
import { fly, hangingEnvelope, nextFrame, prefersLessMotion, wait } from "./motion";

type Stage = "arriving" | "opening" | "paper" | "returning";

interface Props {
  letter: Letter;
  onClose: () => void;
  onEdit: () => void;
  onDelete: () => void;
}

/** El sobre baja del árbol, se abre y deja salir el papel. Al cerrar, vuelve a su rama. */
export function OpenLetter({ letter, onClose, onEdit, onDelete }: Props) {
  const envelope = useRef<HTMLDivElement>(null);
  const closeButton = useRef<HTMLButtonElement>(null);
  const skipped = useRef(false);
  const [stage, setStage] = useState<Stage>(() => (prefersLessMotion() ? "paper" : "arriving"));

  useEffect(() => {
    if (prefersLessMotion()) return;
    let cancelled = false;
    const advance = (next: Stage) => {
      if (!cancelled && !skipped.current) setStage(next);
    };
    void (async () => {
      const origin = hangingEnvelope(letter.id);
      if (origin && envelope.current) {
        await fly(envelope.current, origin.getBoundingClientRect(), { direction: "from", duration: 480 });
      }
      advance("opening");
      await wait(900);
      advance("paper");
    })();
    return () => {
      cancelled = true;
    };
  }, [letter.id]);

  useEffect(() => {
    if (stage === "paper") closeButton.current?.focus({ preventScroll: true });
  }, [stage]);

  const skip = () => {
    skipped.current = true;
    setStage("paper");
  };

  const returnToTree = async () => {
    skipped.current = true;
    if (prefersLessMotion()) return;
    setStage("returning");
    await nextFrame();
    const origin = hangingEnvelope(letter.id);
    if (!origin || !envelope.current) return;
    await wait(220);
    await fly(envelope.current, origin.getBoundingClientRect(), { direction: "to", duration: 480 });
  };

  return (
    <Modal label={`Carta de ${letter.participant_name}`} className="modal--read" exit={returnToTree} onClose={onClose}>
      {(close) => (
        <>
          {stage === "paper" ? (
            <div className="reading">
              <div className="reading__bar">
                <button ref={closeButton} type="button" className="button button--cream" onClick={() => close()}>
                  <X size={20} aria-hidden="true" /> Cerrar la carta
                </button>
              </div>
              <LetterPaper letter={letter} reading />
              <div className="mt-2 flex justify-center gap-2">
                <button type="button" className="quiet-button" onClick={() => close(onEdit)}>
                  <Pencil size={17} aria-hidden="true" /> Editar
                </button>
                <button type="button" className="quiet-button" onClick={() => close(onDelete)}>
                  <Trash2 size={17} aria-hidden="true" /> Eliminar
                </button>
              </div>
            </div>
          ) : (
            <div className="envelope-stage" onClick={stage === "returning" ? undefined : skip}>
              <div ref={envelope} className="envelope-stage__envelope">
                <Envelope design={letter.design_variant} open={stage === "opening"} />
              </div>
            </div>
          )}
        </>
      )}
    </Modal>
  );
}
