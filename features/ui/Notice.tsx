/** The outcome of an action, until it is dismissed. */
export function Notice({
  text,
  isError,
  onDismiss,
}: {
  text: string;
  isError: boolean;
  onDismiss: () => void;
}) {
  return (
    <div
      role={isError ? "alert" : "status"}
      className={`flex items-start gap-3 ${isError ? "text-danger" : "text-accent"}`}
    >
      <span>{text}</span>
      <button
        type="button"
        onClick={onDismiss}
        className="font-medium underline"
      >
        Dismiss
      </button>
    </div>
  );
}
