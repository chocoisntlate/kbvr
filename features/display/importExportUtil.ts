/**
 * Reads a JSON file and hands the parsed value to `onLoad`. Problems are
 * reported through `onError` (shown to the user) instead of being logged,
 * and `onLoad` is not called, so the current content is kept.
 */
export function importJsonFile<T>(
  file: File,
  onLoad: (data: T) => void,
  onError: (message: string) => void,
) {
  const reader = new FileReader();
  reader.onload = (e) => {
    let data: T;
    try {
      data = JSON.parse(e.target?.result as string) as T;
    } catch {
      onError(`Invalid JSON: "${file.name}" could not be read as JSON.`);
      return;
    }
    onLoad(data);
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
