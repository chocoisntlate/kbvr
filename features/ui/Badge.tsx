export function Badge({ children }: { children: React.ReactNode }) {
  return (
    <span className="rounded-[3px] bg-bound px-1.5 text-[13px] font-normal text-bound-ink">
      {children}
    </span>
  );
}
