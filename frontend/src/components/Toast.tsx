import { useEffect } from "react";

export interface ToastMessage {
  id: number;
  text: string;
}

export function Toast({ toast, onDone }: { toast: ToastMessage | null; onDone: () => void }) {
  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(onDone, 5000);
    return () => clearTimeout(timer);
  }, [toast, onDone]);

  return (
    <div role="status" className="toast-area">
      {toast && (
        <div key={toast.id} className="toast">
          <img src="/favicon.svg" alt="" width="34" height="34" />
          {toast.text}
        </div>
      )}
    </div>
  );
}
