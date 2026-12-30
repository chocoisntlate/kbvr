/**
 * What the editor's URL opens: a diagram id, "intro", or "new", which a layout
 * id can follow.
 */
export function editorSource({
  diagram,
  isNew,
  layout,
}: {
  diagram?: string | null;
  isNew?: string | null;
  layout?: string | null;
}) {
  if (isNew) return layout ? `new:${layout}` : "new";
  return diagram ?? "intro";
}

export type Session = {
  url: string;
  /** What the server loaded; it can lag behind the URL. */
  source: string;
  /** The URL that saving gave the open diagram, which must not reopen it. */
  adopted: string | null;
  /** Goes up each time the editor must start afresh. */
  count: number;
};

export function nextSession(
  session: Session,
  url: string,
  source: string,
): Session {
  if (url === session.url && source === session.source) return session;

  const { adopted } = session;
  const isAdopted =
    adopted !== null &&
    [session.url, adopted].includes(url) &&
    [session.source, adopted].includes(source);

  return isAdopted
    ? { ...session, url, source }
    : { url, source, adopted: null, count: session.count + 1 };
}
