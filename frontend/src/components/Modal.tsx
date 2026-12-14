import { useEffect, useRef, useState, type ReactNode } from "react";
import { wait } from "./motion";

export type CloseModal = (then?: () => void) => void;

interface Props {
  label: string;
  className?: string;
  /** Permite cerrar tocando fuera. Se desactiva al escribir para no perder texto. */
  closeOnBackdrop?: boolean;
  /** Impide cerrar, por ejemplo mientras se guarda. */
  locked?: boolean;
  /** Animación propia de salida. No se usa cuando se pasa directamente a otra ventana. */
  exit?: () => Promise<void>;
  onClose: () => void;
  children: (close: CloseModal) => ReactNode;
}

const EXIT_MS = 180;

export function Modal({
  label,
  className = "",
  closeOnBackdrop = true,
  locked = false,
  exit,
  onClose,
  children,
}: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  const leaving = useRef(false);
  const finished = useRef(false);
  const [closing, setClosing] = useState(false);

  useEffect(() => {
    const dialog = ref.current!;
    if (!dialog.open) dialog.showModal();
    document.documentElement.classList.add("modal-open");
    return () => document.documentElement.classList.remove("modal-open");
  }, []);

  const finish = (then?: () => void) => {
    if (finished.current) return;
    finished.current = true;
    ref.current?.close();
    onClose();
    then?.();
  };

  const close: CloseModal = async (then) => {
    if (leaving.current) return;
    leaving.current = true;
    setClosing(true);
    await (exit && !then ? exit() : wait(EXIT_MS));
    finish(then);
  };

  return (
    <dialog
      ref={ref}
      aria-label={label}
      className={`modal ${className}`}
      data-closing={closing || undefined}
      onCancel={(event) => {
        event.preventDefault();
        if (!locked) close();
      }}
      onClose={() => finish()}
      onClick={(event) => {
        if (closeOnBackdrop && !locked && event.target === event.currentTarget) close();
      }}
    >
      {children(close)}
    </dialog>
  );
}
