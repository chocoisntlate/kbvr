import * as z from "zod";

export const ShortcutSchema = z.object({
  keys: z.array(z.string().min(1).max(50)).min(1).max(5),
  description: z.array(z.string().min(1).max(500)).min(1).max(10), // For conflicting keybinds

  tags: z.array(z.string().max(100).optional()).optional(),
  mode: z.string().optional(),
});

export const DiagramSchema = z
  .object({
    name: z.string().min(1).max(100),
    description: z.string().max(500).optional(),
    createdBy: z.string().max(100).optional(),

    modes: z.array(z.string().min(1).max(100)).optional(),
    intendedLayout: z
      .object({
        name: z.string().min(1).max(100),
        fingerprint: z.string().max(64),
      })
      .optional(),
    shortcuts: z.array(ShortcutSchema).min(1),
  })
  .superRefine((diagram, ctx) => {
    // A shortcut's mode must be one of the declared modes (none declared → no mode is valid).
    const declared = new Set(diagram.modes ?? []);
    diagram.shortcuts.forEach((shortcut, i) => {
      if (shortcut.mode !== undefined && !declared.has(shortcut.mode)) {
        ctx.addIssue({
          code: "custom",
          path: ["shortcuts", i, "mode"],
          message: `Mode "${shortcut.mode}" is not declared in modes`,
        });
      }
    });
  });

export type Diagram = z.infer<typeof DiagramSchema>;
export type Shortcut = Diagram["shortcuts"][number];
