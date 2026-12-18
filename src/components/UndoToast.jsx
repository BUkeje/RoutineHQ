import { useEffect } from "react";

const VISIBLE_MS = 6000;

function UndoToast({ message, onUndo, onDismiss }) {
  // Hide the message after a few seconds. The cleanup cancels the timer if the
  // message goes away first. onDismiss must stay the same between renders.
  useEffect(() => {
    const timer = setTimeout(() => onDismiss(null), VISIBLE_MS);

    return () => clearTimeout(timer);
  }, [onDismiss]);

  return (
    <div className="undo-toast" role="status">
      <span>{message}</span>

      <button onClick={onUndo}>Undo</button>
    </div>
  );
}

export default UndoToast;
