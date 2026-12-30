/** Whether page-wide hotkeys must stay off for a key press aimed at `el`. */
export function isTypingTarget(el: Element | null): boolean {
  // Focus falls back to <body> when a focused button inside a modal unmounts.
  if (document.querySelector("dialog[open]")) return true;
  if (!el) return false;
  if (["INPUT", "TEXTAREA", "SELECT"].includes(el.tagName)) return true;
  return (el as HTMLElement).isContentEditable ?? false;
}
