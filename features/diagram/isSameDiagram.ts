import type { Diagram } from "../spec/diagramSchema";

/** Editing and the database can both change the order of a diagram's fields. */
const withSortedFields = (_: string, value: unknown) =>
  value && typeof value === "object" && !Array.isArray(value)
    ? Object.fromEntries(
        Object.entries(value).sort(([a], [b]) => (a < b ? -1 : 1)),
      )
    : value;

export function isSameDiagram(a: Diagram, b: Diagram): boolean {
  return (
    a === b ||
    JSON.stringify(a, withSortedFields) === JSON.stringify(b, withSortedFields)
  );
}
