/** Folds a side panel away, or brings it back. */
export function CollapseButton({
  label,
  direction,
  isExpanded,
  onClick,
  className = "",
}: {
  label: string;
  direction: "left" | "right";
  isExpanded: boolean;
  onClick: () => void;
  className?: string;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      aria-expanded={isExpanded}
      onClick={onClick}
      className={`size-7 shrink-0 rounded text-lg leading-none text-mute hover:bg-soft ${className}`}
    >
      {direction === "left" ? "«" : "»"}
    </button>
  );
}
