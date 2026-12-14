import { useEffect, useRef, useState, type ReactNode } from "react";

export type CloseModal = (then?: () => void) => void;

interface Props {
  label: string;
  className?: string;
  /** Permite cerrar tocando fuera. Se desactiva al escribir para no perder texto. */
  closeOnBackdrop?: boolean;
  onClose: () => void;
  children: (close: CloseModal) => ReactNode;
}

const EXIT_MS = 180;

export function Modal({ label, className = "", closeOnBackdrop = true, onClose, children }: Props) {
  const ref = useRef<HTMLDialogElement>(null);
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

  const close: CloseModal = (then) => {
    setClosing(true);
    setTimeout(() => finish(then), EXIT_MS);
  };

  return (
    <dialog
      ref={ref}
      aria-label={label}
      className={`modal ${className}`}
      data-closing={closing || undefined}
      onCancel={(event) => {
        event.preventDefault();
        close();
      }}
      onClose={() => finish()}
      onClick={(event) => {
        if (closeOnBackdrop && event.target === event.currentTarget) close();
      }}
    >
      {children(close)}
    </dialog>
  );
}
