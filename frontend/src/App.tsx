import { Mail } from "lucide-react";
import { useCallback, useState } from "react";
import { DeleteConfirm } from "./components/DeleteConfirm";
import { LetterForm } from "./components/LetterForm";
import { Modal } from "./components/Modal";
import { hangingEnvelope, prefersLessMotion } from "./components/motion";
import { OpenLetter } from "./components/OpenLetter";
import { PublishLetter } from "./components/PublishLetter";
import { Ground, Snowfall } from "./components/Scenery";
import { Toast, type ToastMessage } from "./components/Toast";
import { Tree } from "./components/Tree";
import { useDraft } from "./hooks/useDraft";
import { useLetters } from "./hooks/useLetters";
import type { Letter, LetterInput } from "./services/letters";

type View =
  | { type: "read"; letter: Letter }
  | { type: "write"; failure?: string }
  | { type: "publish"; input: LetterInput }
  | { type: "edit"; letter: Letter }
  | { type: "delete"; letter: Letter };

/** Personas distintas: "Ana" y "ana" cuentan como una. */
function countPeople(letters: Letter[]): number {
  return new Set(letters.map((letter) => letter.participant_name.toLocaleLowerCase("es"))).size;
}

export function App() {
  const { letters, error, reload, create, update, remove, forget } = useLetters();
  const { draft, saveDraft, clearDraft } = useDraft();
  const [view, setView] = useState<View | null>(null);
  const [toast, setToast] = useState<ToastMessage | null>(null);
  const [freshId, setFreshId] = useState<string | null>(null);
  const [fallingId, setFallingId] = useState<string | null>(null);

  const notify = (text: string) => setToast({ id: Date.now(), text });
  const dismissToast = useCallback(() => setToast(null), []);
  const closeView = () => setView(null);

  const hung = () => {
    const { id } = draft;
    setView(null);
    setFreshId(id);
    clearDraft();
    notify("¡Tu carta ya está colgada en nuestro árbol de Navidad!");
    hangingEnvelope(id)?.closest("button")?.focus({ preventScroll: true });
    setTimeout(() => setFreshId((current) => (current === id ? null : current)), 4000);
    void reload();
  };

  const letFall = (id: string) => {
    notify("La carta se retiró del árbol.");
    setFallingId(id);
    const gone = () => {
      forget(id);
      setFallingId(null);
      void reload();
    };
    setTimeout(gone, prefersLessMotion() ? 0 : 700);
  };

  const total = letters?.length ?? 0;
  const people = countPeople(letters ?? []);
  const awayId = view?.type === "read" ? view.letter.id : view?.type === "publish" ? draft.id : null;

  return (
    <>
      <div className="scene">
        <Snowfall />
        <div className="scene__inner">
          <header className="intro">
            <h1 className="font-title">Cartas de Navidad</h1>
            <p className="intro__lead">
              Esta Navidad, deja que tu familia conozca tus deseos. Escribe tu carta y comparte un poquito de ilusión.
            </p>
            <button
              type="button"
              className="button button--primary button--large"
              onClick={() => {
                dismissToast();
                setView({ type: "write" });
              }}
            >
              <Mail size={22} aria-hidden="true" />
              {letters?.length === 0 ? "Escribir la primera carta" : "Escribir mi carta"}
            </button>
            {total > 0 && (
              <dl className="intro__facts">
                <div>
                  <dt>{total === 1 ? "carta en el árbol" : "cartas en el árbol"}</dt>
                  <dd>{total}</dd>
                </div>
                <div>
                  <dt>{people === 1 ? "integrante ya escribió" : "integrantes ya escribieron"}</dt>
                  <dd>{people}</dd>
                </div>
              </dl>
            )}
          </header>

          <main className="min-w-0">
            <h2 className="tree-title font-title">
              {letters?.length === 0 ? "¡Nuestro árbol está esperando!" : "Nuestros deseos de Navidad"}
            </h2>
            <div className="tree-hint">
              {error ? (
                <div role="alert" className="notice">
                  <p>{error}</p>
                  <button type="button" className="button button--plain" onClick={() => void reload()}>
                    Volver a intentar
                  </button>
                </div>
              ) : !letters ? (
                <p role="status">Buscando las cartas…</p>
              ) : total === 0 ? (
                <p>Sé el primero en colgar tus deseos esta Navidad.</p>
              ) : (
                <p>Toca un sobre para abrir la carta.</p>
              )}
            </div>
            <Tree
              letters={letters ?? []}
              awayId={awayId}
              freshId={freshId}
              fallingId={fallingId}
              onOpen={(letter) => setView({ type: "read", letter })}
            />
          </main>
        </div>
        <Ground total={total} />
      </div>

      {view?.type === "read" && (
        <OpenLetter
          key={view.letter.id}
          letter={view.letter}
          onClose={closeView}
          onEdit={() => setView({ type: "edit", letter: view.letter })}
          onDelete={() => setView({ type: "delete", letter: view.letter })}
        />
      )}

      {view?.type === "write" && (
        <Modal key="write" label="Escribir mi carta" className="modal--write" closeOnBackdrop={false} onClose={closeView}>
          {(close) => (
            <LetterForm
              mode="new"
              initial={draft}
              failure={view.failure}
              onChange={(values) => saveDraft({ ...values, id: draft.id })}
              onSubmit={(input) => close(() => setView({ type: "publish", input }))}
              onCancel={() => close()}
            />
          )}
        </Modal>
      )}

      {view?.type === "publish" && (
        <PublishLetter
          id={draft.id}
          input={view.input}
          save={() => create(draft.id, view.input)}
          onHung={hung}
          onFailed={(failure) => setView({ type: "write", failure })}
        />
      )}

      {view?.type === "edit" && (
        <Modal key="edit" label="Editar la carta" className="modal--write" closeOnBackdrop={false} onClose={closeView}>
          {(close) => (
            <LetterForm
              mode="edit"
              initial={view.letter}
              createdAt={view.letter.created_at}
              onSubmit={async (input) => {
                await update(view.letter.id, input);
                close(() => notify("Los cambios quedaron guardados."));
              }}
              onCancel={() => close()}
            />
          )}
        </Modal>
      )}

      {view?.type === "delete" && (
        <Modal key="delete" label="Eliminar carta" className="modal--confirm" onClose={closeView}>
          {(close) => (
            <DeleteConfirm
              name={view.letter.participant_name}
              onCancel={() => close()}
              onConfirm={async () => {
                await remove(view.letter.id);
                close(() => letFall(view.letter.id));
              }}
            />
          )}
        </Modal>
      )}

      <Toast toast={toast} onDone={dismissToast} />
    </>
  );
}
