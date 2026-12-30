import type { Layout } from "../spec/layoutSchema";

/** Lists the layout's key IDs in PROMPT.md's ```text block. */
export function withLayoutKeys(prompt: string, layout: Layout): string {
  const ids = layout.rows
    .map((row) => row.flatMap(({ id }) => id ?? []).join(" "))
    .filter(Boolean)
    .join("\n");
  return prompt.replace(
    /```text\n[\s\S]*?\n```/,
    () => `\`\`\`text\n${ids}\n\`\`\``,
  );
}
