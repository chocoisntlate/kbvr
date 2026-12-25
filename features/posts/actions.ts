"use server";

import { revalidatePath } from "next/cache";
import type { z } from "zod";
import { getServerAuthContext, type AuthUser } from "@/utils/supabase/server";
import { createAdminClient } from "@/utils/supabase/admin";
import { DiagramSchema, type Diagram } from "@/features/spec/diagramSchema";
import { LayoutSchema, type Layout } from "@/features/spec/layoutSchema";
import { PostMeta } from "./types";
import { OFFICIAL_ACCOUNT_EMAILS } from "./officialAccounts";

type PostTable = "diagrams" | "layouts";
type SavedTable = "saved_diagrams" | "saved_layouts";

async function requireUser() {
  const { supabase, user } = await getServerAuthContext();
  if (!supabase || !user) throw new Error("You must be signed in to do this.");
  return { supabase, user };
}

function isOfficialAccount(user: AuthUser): boolean {
  return !!user.email && OFFICIAL_ACCOUNT_EMAILS.includes(user.email);
}

function revalidatePostPages() {
  revalidatePath("/");
  revalidatePath("/browse");
  revalidatePath("/library");
}

/* ---------- Shared helpers ---------- */

async function insertPost<T>(
  table: PostTable,
  schema: z.ZodType<T>,
  data: T,
  isPublic: boolean,
  forkedFromId?: string,
): Promise<PostMeta> {
  const { supabase, user } = await requireUser();
  const parsed = schema.parse(data);
  const isOfficial = isOfficialAccount(user);

  // Users have no write access to is_official (0010_protect_post_columns.sql);
  // owner_display_name is filled in from profiles by a trigger there.
  const { data: row, error } = await (
    isOfficial ? createAdminClient() : supabase
  )
    .from(table)
    .insert({
      owner_id: user.id,
      data: parsed,
      is_public: isPublic,
      forked_from_id: forkedFromId,
      ...(isOfficial && { is_official: true }),
    })
    .select("id, owner_display_name")
    .single();
  if (error) throw error;

  revalidatePostPages();
  return {
    id: row.id,
    ownerId: user.id,
    ownerDisplayName: row.owner_display_name,
    isPublic,
    isSavedByMe: false,
    isOfficial,
  };
}

async function updatePost<T>(
  table: PostTable,
  schema: z.ZodType<T>,
  id: string,
  data: T,
): Promise<void> {
  const { supabase, user } = await requireUser();
  const parsed = schema.parse(data);

  const { data: updated, error } = await supabase
    .from(table)
    .update({ data: parsed, updated_at: new Date().toISOString() })
    .eq("id", id)
    .eq("owner_id", user.id)
    .select("id");
  if (error) throw error;
  // A write blocked by the owner filter or RLS matches no rows but returns
  // no error, so check that a row actually changed.
  if (!updated?.length) {
    throw new Error("Couldn't save: this post doesn't exist or isn't yours.");
  }

  revalidatePostPages();
}

async function duplicatePost<T>(
  table: PostTable,
  schema: z.ZodType<T>,
  sourceId: string,
  isPublic: boolean,
): Promise<PostMeta> {
  const { supabase } = await requireUser();

  const { data: source, error } = await supabase
    .from(table)
    .select("data")
    .eq("id", sourceId)
    .single();
  if (error) throw error;

  // insertPost re-validates rather than trusting the stored row
  return insertPost(table, schema, source.data, isPublic, sourceId);
}

async function toggleVisibility(
  table: PostTable,
  id: string,
  isPublic: boolean,
): Promise<void> {
  const { supabase, user } = await requireUser();
  const { error } = await supabase
    .from(table)
    .update({ is_public: isPublic, updated_at: new Date().toISOString() })
    .eq("id", id)
    .eq("owner_id", user.id);
  if (error) throw error;
  revalidatePostPages();
}

async function deletePost(table: PostTable, id: string): Promise<void> {
  const { supabase, user } = await requireUser();
  const { error } = await supabase
    .from(table)
    .delete()
    .eq("id", id)
    .eq("owner_id", user.id);
  if (error) throw error;
  revalidatePostPages();
}

async function saveReference(
  sourceTable: PostTable,
  savedTable: SavedTable,
  idColumn: string,
  id: string,
): Promise<void> {
  const { supabase, user } = await requireUser();

  const { data: source, error: sourceError } = await supabase
    .from(sourceTable)
    .select("owner_id")
    .eq("id", id)
    .single();
  if (sourceError) throw sourceError;
  if (source.owner_id === user.id) {
    throw new Error("You already own this.");
  }

  const { error } = await supabase
    .from(savedTable)
    .upsert({ user_id: user.id, [idColumn]: id });
  if (error) throw error;
  revalidatePostPages();
}

async function removeSavedReference(
  savedTable: SavedTable,
  idColumn: string,
  id: string,
): Promise<void> {
  const { supabase, user } = await requireUser();
  const { error } = await supabase
    .from(savedTable)
    .delete()
    .eq("user_id", user.id)
    .eq(idColumn, id);
  if (error) throw error;
  revalidatePostPages();
}

/* ---------- Diagrams ---------- */

export async function saveNewDiagram(
  data: Diagram,
  isPublic: boolean,
  forkedFromId?: string,
): Promise<PostMeta> {
  return insertPost("diagrams", DiagramSchema, data, isPublic, forkedFromId);
}

export async function updateDiagram(id: string, data: Diagram): Promise<void> {
  return updatePost("diagrams", DiagramSchema, id, data);
}

export async function duplicateDiagram(
  sourceId: string,
  isPublic: boolean,
): Promise<PostMeta> {
  return duplicatePost("diagrams", DiagramSchema, sourceId, isPublic);
}

export async function saveDiagramReference(diagramId: string): Promise<void> {
  return saveReference("diagrams", "saved_diagrams", "diagram_id", diagramId);
}

export async function removeSavedDiagram(diagramId: string): Promise<void> {
  return removeSavedReference("saved_diagrams", "diagram_id", diagramId);
}

export async function toggleDiagramVisibility(
  id: string,
  isPublic: boolean,
): Promise<void> {
  return toggleVisibility("diagrams", id, isPublic);
}

export async function deleteDiagram(id: string): Promise<void> {
  return deletePost("diagrams", id);
}

/* ---------- Layouts ---------- */

export async function saveNewLayout(
  data: Layout,
  isPublic: boolean,
  forkedFromId?: string,
): Promise<PostMeta> {
  return insertPost("layouts", LayoutSchema, data, isPublic, forkedFromId);
}

export async function updateLayout(id: string, data: Layout): Promise<void> {
  return updatePost("layouts", LayoutSchema, id, data);
}

export async function duplicateLayout(
  sourceId: string,
  isPublic: boolean,
): Promise<PostMeta> {
  return duplicatePost("layouts", LayoutSchema, sourceId, isPublic);
}

export async function saveLayoutReference(layoutId: string): Promise<void> {
  return saveReference("layouts", "saved_layouts", "layout_id", layoutId);
}

export async function removeSavedLayout(layoutId: string): Promise<void> {
  return removeSavedReference("saved_layouts", "layout_id", layoutId);
}

export async function toggleLayoutVisibility(
  id: string,
  isPublic: boolean,
): Promise<void> {
  return toggleVisibility("layouts", id, isPublic);
}

export async function setDefaultLayout(layoutId: string): Promise<void> {
  const { supabase, user } = await requireUser();

  const [{ error: saveError }, { error: profileError }] = await Promise.all([
    supabase
      .from("saved_layouts")
      .upsert({ user_id: user.id, layout_id: layoutId }),
    supabase
      .from("profiles")
      .upsert({ id: user.id, default_layout_id: layoutId }),
  ]);
  if (saveError) throw saveError;
  if (profileError) throw profileError;

  revalidatePostPages();
}

export async function deleteLayout(id: string): Promise<void> {
  return deletePost("layouts", id);
}
