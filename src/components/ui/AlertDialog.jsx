import { useEffect, useRef } from "react";

export default function AlertDialog({ open, title, message, onClose }) {
  const okRef = useRef(null);

  useEffect(() => {
    if (!open) return;

    const previouslyFocused = document.activeElement;
    okRef.current?.focus();

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    function onKeyDown(e) {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
      }
    }
    document.addEventListener("keydown", onKeyDown);

    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = prevOverflow;
      if (previouslyFocused instanceof HTMLElement) previouslyFocused.focus();
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="modal-backdrop" onMouseDown={onClose}>
      <div
        className="modal"
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="alert-title"
        aria-describedby="alert-message"
        onMouseDown={(e) => e.stopPropagation()}
      >
        <h2 id="alert-title" className="modal__title">{title}</h2>
        <p id="alert-message" className="modal__description">{message}</p>
        <div className="modal__actions">
          <button ref={okRef} type="button" className="btn btn--primary" onClick={onClose}>
            ОК
          </button>
        </div>
      </div>
    </div>
  );
}