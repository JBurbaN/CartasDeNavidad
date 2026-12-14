import { Mail, X } from "lucide-react";
import { useCallback, useState } from "react";
import { DeleteConfirm } from "./components/DeleteConfirm";
import { Garland } from "./components/Garland";
import { LetterForm } from "./components/LetterForm";
import { LetterActions, LetterGrid } from "./components/LetterGrid";
import { LetterPaper } from "./components/LetterPaper";
import { Mailbox } from "./components/Mailbox";
import { Modal } from "./components/Modal";
import { Toast, type ToastMessage } from "./components/Toast";
import { useLetters } from "./hooks/useLetters";
import type { Letter } from "./services/letters";

type View =
  | { type: "read"; letter: Letter }
  | { type: "write"; letter?: Letter }
  | { type: "delete"; letter: Letter };

const nameList = new Intl.ListFormat("es", { type: "conjunction" });

/** Nombres sin repetir: "Ana" y "ana" son la misma persona. */
function uniqueNames(letters: Letter[]): string[] {
  const names = new Map<string, string>();
  for (const { participant_name } of [...letters].reverse()) {
    const key = participant_name.toLocaleLowerCase("es");
    if (!names.has(key)) names.set(key, participant_name);
  }
  return [...names.values()];
}

export function App() {
  const { letters, error, reload, save, remove } = useLetters();
  const [view, setView] = useState<View | null>(null);
  const [toast, setToast] = useState<ToastMessage | null>(null);

  const notify = (text: string) => setToast({ id: Date.now(), text });
  const dismissToast = useCallback(() => setToast(null), []);
  const closeView = () => setView(null);

  const total = letters?.length ?? 0;
  const names = uniqueNames(letters ?? []);

  return (
    <>
      <header className="hero">
        <Garland lit={names.length} />
        <Snowfall />
        <div className="hero__inner">
          <div className="hero__text">
            <h1 className="font-title">Cartas de Navidad</h1>
            <p className="hero__lead">
              Esta Navidad, deja que tu familia conozca tus deseos. Escribe tu carta y comparte un poquito de ilusión.
            </p>
            <button
              type="button"
              className="button button--primary button--large"
              onClick={() => setView({ type: "write" })}
            >
              <Mail size={22} aria-hidden="true" /> Escribir mi carta
            </button>
            {letters && (
              <div className="hero__facts">
                <dl>
                  <div>
                    <dt>{total === 1 ? "carta recibida" : "cartas recibidas"}</dt>
                    <dd>{total}</dd>
                  </div>
                  <div>
                    <dt>{names.length === 1 ? "integrante ya escribió" : "integrantes ya escribieron"}</dt>
                    <dd>{names.length}</dd>
                  </div>
                </dl>
                <p>
                  {names.length > 0 && <>{nameList.format(names)}. </>}
                  Cada integrante que escribe enciende una luz.
                </p>
              </div>
            )}
          </div>
          <Mailbox total={total} className="hero__mailbox" />
        </div>
        <svg className="hero__snow" viewBox="0 0 1200 60" preserveAspectRatio="none" aria-hidden="true">
          <path d="M0 34C140 4 300 8 460 26s300 22 430 2 220-18 310 4v28H0z" />
        </svg>
      </header>

      <main className="table-top">
        <div className="mx-auto max-w-6xl px-4 pt-10 pb-20 sm:px-6 sm:pt-14">
          <h2 className="mb-7 text-center text-balance font-title text-[2rem] leading-tight text-cream sm:mb-10 sm:text-[2.6rem]">
            Nuestros deseos de Navidad
          </h2>

          {error && (
            <div role="alert" className="notice mb-8">
              <p>{error}</p>
              <button type="button" className="button button--plain" onClick={() => void reload()}>
                Volver a intentar
              </button>
            </div>
          )}

          {!letters && !error && <Loading />}

          {letters?.length === 0 && (
            <div className="empty">
              <EmptyIllustration />
              <h3 className="font-title text-[1.7rem] leading-tight text-red-deep">¡Nuestro buzón está esperando!</h3>
              <p className="mt-2 mb-6 text-lg">Sé el primero en compartir tus deseos esta Navidad.</p>
              <button type="button" className="button button--primary" onClick={() => setView({ type: "write" })}>
                Escribir la primera carta
              </button>
            </div>
          )}

          {!!letters?.length && (
            <LetterGrid
              letters={letters}
              onOpen={(letter) => setView({ type: "read", letter })}
              onEdit={(letter) => setView({ type: "write", letter })}
              onDelete={(letter) => setView({ type: "delete", letter })}
            />
          )}
        </div>
      </main>

      {view?.type === "read" && (
        <Modal key="read" label={`Carta de ${view.letter.participant_name}`} className="modal--read" onClose={closeView}>
          {(close) => (
            <>
              <div className="mb-2 flex justify-end">
                <button type="button" className="quiet-button" onClick={() => close()}>
                  <X size={18} aria-hidden="true" /> Cerrar
                </button>
              </div>
              <LetterPaper letter={view.letter} reading />
              <LetterActions
                name={view.letter.participant_name}
                onEdit={() => close(() => setView({ type: "write", letter: view.letter }))}
                onDelete={() => close(() => setView({ type: "delete", letter: view.letter }))}
              />
            </>
          )}
        </Modal>
      )}

      {view?.type === "write" && (
        <Modal
          key="write"
          label={view.letter ? "Editar la carta" : "Escribir mi carta"}
          className="modal--write"
          closeOnBackdrop={false}
          onClose={closeView}
        >
          {(close) => (
            <LetterForm
              letter={view.letter}
              onCancel={() => close()}
              onSave={async (input) => {
                await save(input, view.letter?.id);
                close(() => notify(view.letter ? "Los cambios quedaron guardados." : "¡Tu carta ya está en el buzón!"));
              }}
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
                close(() => notify("La carta salió del buzón."));
              }}
            />
          )}
        </Modal>
      )}

      <Toast toast={toast} onDone={dismissToast} />
    </>
  );
}

function Snowfall() {
  return (
    <div className="snowfall" aria-hidden="true">
      {Array.from({ length: 16 }, (_, i) => (
        <span
          key={i}
          style={{
            left: `${(i * 61.8) % 100}%`,
            width: 3 + (i % 3) * 2,
            height: 3 + (i % 3) * 2,
            animationDuration: `${13 + (i % 5) * 3}s`,
            animationDelay: `${i * -2.3}s`,
          }}
        />
      ))}
    </div>
  );
}

function Loading() {
  return (
    <div role="status">
      <p className="mb-6 text-center text-lg text-cream">Abriendo el buzón…</p>
      <div className="grid gap-7 md:grid-cols-2 lg:grid-cols-3" aria-hidden="true">
        {[240, 300, 220].map((height) => (
          <div key={height} className="paper-loading" style={{ height }} />
        ))}
      </div>
    </div>
  );
}

function EmptyIllustration() {
  return (
    <svg viewBox="0 0 220 150" className="mx-auto mb-4 w-52" aria-hidden="true">
      <path d="M40 62L110 12l70 50v74H40z" fill="#8a2623" />
      <path d="M58 34h104v80H58z" fill="#fffaf0" stroke="#dcc894" strokeWidth="1.5" />
      <path d="M72 52h52M72 64h76M72 76h66" stroke="#dcc894" strokeWidth="3" strokeLinecap="round" />
      <path d="M40 62l70 48 70-48v74a6 6 0 0 1-6 6H46a6 6 0 0 1-6-6z" fill="#b5372f" />
      <path d="M42 140l54-40M178 140l-54-40" stroke="#8a2623" strokeWidth="2" />
      <path d="M110 92l5 11 12 1-9 8 3 12-11-6-11 6 3-12-9-8 12-1z" fill="#e2bd63" />
      <path d="M20 30l3 6 6 3-6 3-3 6-3-6-6-3 6-3zM198 20l2 5 5 2-5 2-2 5-2-5-5-2 5-2z" fill="#c9a24f" />
    </svg>
  );
}
