import { useId, type ReactNode, type RefObject } from "react";
import "./DeleteDialog.css";

export function DeleteDialog({ dialogRef, item, children, onConfirm, error, busy = false, onClose }: {
  dialogRef: RefObject<HTMLDialogElement | null>;
  item: "trip" | "chat";
  children: ReactNode;
  onConfirm: () => void;
  error?: string;
  busy?: boolean;
  onClose?: () => void;
}) {
  const id = useId();
  return (
    <dialog ref={dialogRef} className="home-delete-dialog" aria-labelledby={id} aria-describedby={id + "-description"}
      onClose={onClose} onCancel={event => { if (busy) event.preventDefault(); }}>
      <h2 id={id}>Delete this {item}?</h2>
      <p id={id + "-description"}>{children}</p>
      {error && <p className="home-plan-delete-error app-error" role="alert">{error}</p>}
      <div className="home-delete-actions">
        <button type="button" disabled={busy} onClick={() => dialogRef.current?.close()}>Cancel</button>
        <button type="button" className="home-delete-confirm" disabled={busy} onClick={onConfirm}>
          {busy ? "Deleting…" : `Delete ${item}`}
        </button>
      </div>
    </dialog>
  );
}
