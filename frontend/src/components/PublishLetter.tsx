import { useEffect, useRef, useState } from "react";
import type { LetterInput } from "../services/letters";
import { Envelope } from "./Envelope";
import { LetterPaper } from "./LetterPaper";
import { Modal } from "./Modal";
import { fly, hangingEnvelope, nextFrame, prefersLessMotion, wait } from "./motion";

type Stage = "saving" | "folding" | "sealed" | "flying";

const MESSAGES: Record<Stage, string> = {
  saving: "Guardando tu carta…",
  folding: "Doblando tu carta…",
  sealed: "Sellando el sobre…",
  flying: "Buscándole una rama…",
};

interface Props {
  id: string;
  input: LetterInput;
  /** Guarda en el servidor. La animación solo empieza si termina bien. */
  save: () => Promise<void>;
  onHung: () => void;
  onFailed: (message: string) => void;
}

export function PublishLetter({ id, input, save, onHung, onFailed }: Props) {
  const started = useRef(false);
  const envelope = useRef<HTMLDivElement>(null);
  const [stage, setStage] = useState<Stage>("saving");
  const [createdAt] = useState(() => new Date().toISOString());

  useEffect(() => {
    if (started.current) return;
    started.current = true;
    void (async () => {
      const calm = prefersLessMotion();
      try {
        // Un momento mínimo para que se alcance a ver la carta terminada.
        await Promise.all([save(), wait(calm ? 0 : 1100)]);
      } catch (cause) {
        onFailed((cause as Error).message);
        return;
      }
      const place = () => hangingEnvelope(id);
      if (calm) {
        place()?.scrollIntoView({ block: "center" });
        onHung();
        return;
      }
      setStage("folding");
      await wait(650);
      setStage("sealed");
      await wait(1150);
      // El árbol se acomoda detrás del fondo oscuro, antes de que se aclare.
      place()?.scrollIntoView({ block: "center" });
      await nextFrame();
      setStage("flying");
      const target = place();
      if (target && envelope.current) {
        await fly(envelope.current, target.getBoundingClientRect(), { direction: "to", duration: 1150, lift: 90 });
      }
      onHung();
    })();
    // La secuencia corre una sola vez por carta.
  }, []);

  return (
    <Modal label="Colgando tu carta" className="modal--publish" locked closeOnBackdrop={false} onClose={() => undefined}>
      {() => (
        <div className="publish" data-stage={stage}>
          <p role="status" className="publish__message">
            {MESSAGES[stage]}
          </p>
          <div className="publish__scene">
            {(stage === "saving" || stage === "folding") && (
              <div className="publish__paper">
                <LetterPaper letter={{ ...input, created_at: createdAt }} />
              </div>
            )}
            {stage !== "saving" && (
              <div ref={envelope} className="publish__envelope">
                <Envelope design={input.design_variant} open={stage === "folding"} />
              </div>
            )}
          </div>
        </div>
      )}
    </Modal>
  );
}
