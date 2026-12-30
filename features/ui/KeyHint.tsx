/** The keyboard shortcut for a button, shown after its label. */
export function KeyHint({ children }: { children: React.ReactNode }) {
  return (
    <kbd className="ml-1.5 font-sans font-normal opacity-65">{children}</kbd>
  );
}
