import type { z } from "zod";
import { formatIssues } from "../spec/formatIssues";
import { LayoutSchema } from "../spec/layoutSchema";

/**
 * Reads a JSON file, validates it against `schema` (the same schemas the JSON
 * editor uses) and hands the result to `onLoad`. Problems are reported
 * through `onError` (shown to the user) and `onLoad` is not called, so the
 * current content is kept.
 */
export function importJsonFile<T>({
  file,
  kind,
  schema,
  onLoad,
  onError,
}: {
  file: File;
  kind: "diagram" | "layout";
  schema: z.ZodType<T>;
  onLoad: (data: T) => void;
  onError: (message: string) => void;
}) {
  const reader = new FileReader();
  reader.onload = (e) => {
    let json: unknown;
    try {
      json = JSON.parse(e.target?.result as string);
    } catch {
      onError(`Invalid JSON: "${file.name}" could not be read as JSON.`);
      return;
    }

    const result = schema.safeParse(json);
    if (!result.success) {
      if (kind === "diagram" && LayoutSchema.safeParse(json).success) {
        onError(
          `"${file.name}" is a layout. Add it from the Layout menu above the keyboard.`,
        );
        return;
      }
      onError(`Invalid ${kind}: ${formatIssues(result.error)}`);
      return;
    }
    onLoad(result.data);
  };
  reader.onerror = () => onError(`Could not read "${file.name}".`);
  reader.readAsText(file);
}

export function exportJson(
  name: string,
  data: object,
  extension: "keydiagram" | "keylayout",
) {
  const safeName = name
    .toLowerCase()
    .replace(/\s+/g, "-")
    .replace(/[^a-z0-9-_]/g, "");
  const filename = `${safeName}.${extension}.json`;

  const blob = new Blob([JSON.stringify(data, null, 2)], {
    type: "application/json",
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}
