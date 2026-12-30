import { INTRODUCTION_DIAGRAM } from "@/examples/default.diagram";
import vimDiagram from "@/examples/vim.diagram.json";
import type { Diagram } from "@/features/spec/diagramSchema";
import type { DiagramPost, DiagramPostSummary } from "./types";

/*
 * Stand-ins for the database when Supabase isn't configured, so Browse and the
 * editor have something to show in local development.
 */

function toExamplePost(id: string, data: Diagram): DiagramPost {
  return {
    id,
    ownerId: "example",
    ownerDisplayName: null,
    data,
    isPublic: true,
    isOfficial: false,
    forkedFromId: null,
    createdAt: "2026-01-01T00:00:00Z",
    updatedAt: "2026-01-01T00:00:00Z",
  };
}

const EXAMPLE_DIAGRAMS = [
  toExamplePost("example-introduction", INTRODUCTION_DIAGRAM),
  toExamplePost("example-vim", vimDiagram),
];

export function getExampleDiagram(id: string): DiagramPost | undefined {
  return EXAMPLE_DIAGRAMS.find((post) => post.id === id);
}

export function searchExampleDiagrams(query: string): DiagramPostSummary[] {
  const term = query.trim().toLowerCase();
  return EXAMPLE_DIAGRAMS.filter(({ data }) =>
    `${data.name}\n${data.description ?? ""}`.toLowerCase().includes(term),
  ).map(({ data, ...post }) => ({
    ...post,
    name: data.name,
    description: data.description ?? null,
    shortcutCount: data.shortcuts.length,
    saveCount: 0,
  }));
}
