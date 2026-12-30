import type { Shortcut } from "../spec/diagramSchema";
import { groupActionsByMode } from "./groupActions";

/**
 * The actions of shortcuts that share keys: under mode headings when several
 * modes are on show, otherwise as bullets if there is more than one.
 */
export function ActionList({
  shortcuts,
  showModes,
}: {
  shortcuts: Shortcut[];
  showModes: boolean;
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
              <p key={i}>{action}</p>
            ))}
          </div>
        ))}
      </div>
    );
  }

  const actions = shortcuts.flatMap(({ description }) => description);
  if (actions.length === 1) return <p>{actions[0]}</p>;

  return (
    <ul className="list-disc pl-4">
      {actions.map((action, i) => (
        <li key={i}>{action}</li>
      ))}
    </ul>
  );
}
