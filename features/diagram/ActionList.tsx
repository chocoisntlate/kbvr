import type { ReactNode } from "react";
import type { Shortcut } from "../spec/diagramSchema";
import { groupActionsByMode } from "./groupActions";

/**
 * The actions of shortcuts that share keys: under mode headings when several
 * modes are on show, otherwise as bullets if there is more than one.
 */
export function ActionList({
  shortcuts,
  showModes,
  highlight = "",
}: {
  shortcuts: Shortcut[];
  showModes: boolean;
  /** Text to mark in the actions. */
  highlight?: string;
}) {
  if (showModes) {
    return (
      <div className="flex flex-col gap-1">
        {groupActionsByMode(shortcuts).map(({ mode, actions }) => (
          <div key={mode ?? ""}>
            <p className="text-[12.5px] leading-snug opacity-70 first-letter:uppercase">
              {mode ?? "No mode"}
            </p>
            {actions.map((action, i) => (
              <p key={i}>{mark(action, highlight)}</p>
            ))}
          </div>
        ))}
      </div>
    );
  }

  const actions = shortcuts.flatMap(({ description }) => description);
  if (actions.length === 1) return <p>{mark(actions[0], highlight)}</p>;

  return (
    <ul className="list-disc pl-4">
      {actions.map((action, i) => (
        <li key={i}>{mark(action, highlight)}</li>
      ))}
    </ul>
  );
}

function mark(action: string, highlight: string): ReactNode {
  const start = highlight
    ? action.toLowerCase().indexOf(highlight.toLowerCase())
    : -1;
  if (start === -1) return action;

  const end = start + highlight.length;
  return (
    <>
      {action.slice(0, start)}
      <mark className="bg-transparent font-semibold text-inherit underline">
        {action.slice(start, end)}
      </mark>
      {action.slice(end)}
    </>
  );
}
