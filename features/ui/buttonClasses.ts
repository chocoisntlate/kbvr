export type ButtonVariant = "filled" | "ghost";
export type ButtonTone = "neutral" | "primary" | "danger";

const filledToneClasses: Record<ButtonTone, string> = {
  neutral: "bg-soft text-ink not-disabled:hover:bg-soft-hover",
  primary: "bg-accent text-accent-ink",
  danger: "bg-soft text-danger not-disabled:hover:bg-soft-hover",
};

const ghostToneClasses: Record<ButtonTone, string> = {
  neutral: "text-mute hover:underline",
  primary: "text-accent hover:underline",
  danger: "text-danger hover:underline",
};

/** For links that look like a button; everything else uses <Button>. */
export function buttonClasses({
  variant = "filled",
  tone = "neutral",
}: {
  variant?: ButtonVariant;
  tone?: ButtonTone;
} = {}) {
  const toneClasses =
    variant === "filled" ? filledToneClasses[tone] : ghostToneClasses[tone];
  return `inline-block whitespace-nowrap rounded px-3 py-1.5 text-sm font-medium active:translate-y-px disabled:cursor-not-allowed disabled:opacity-50 disabled:active:translate-y-0 ${toneClasses}`;
}
