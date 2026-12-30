"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { QWERTY_US_80 } from "@/examples/default.layout";
import { useAuth } from "@/features/auth/AuthContext";
import {
  getLayoutAction,
  getMyLayoutsAction,
  searchPostsAction,
} from "@/features/posts/readActions";
import type { LayoutPostSummary } from "@/features/posts/types";
import { isSupabaseConfigured } from "@/utils/supabase/config";
import { importJsonFile } from "../display/importExportUtil";
import { LayoutSchema, type Layout } from "../spec/layoutSchema";
import { Badge } from "../ui/Badge";
import { Button } from "../ui/Button";
import { FileInput } from "../ui/FileInput";
import { inputClasses } from "../ui/inputClasses";
import { ModalShell } from "../ui/Modal";

/** How many layouts a group shows before "Show more". */
const SHORT_LIST = 5;
const LOAD_ERROR = "Couldn't load the layouts. Please try again.";

/** Copies a standard, own, saved, public or imported layout into the diagram. */
export function AddLayoutDialog({
  onCancel,
  onAdd,
}: {
  onCancel: () => void;
  /** Returns why the layout can't be added, or null if it was. */
  onAdd: (layout: Layout) => string | null;
}) {
  const { user } = useAuth();
  const isSignedIn = !!user;
  const [query, setQuery] = useState("");
  const [mine, setMine] = useState<LayoutPostSummary[] | null>(null);
  const [found, setFound] = useState<{
    query: string;
    posts: LayoutPostSummary[];
    hasMore: boolean;
  } | null>(null);
  const [isAdding, setIsAdding] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!isSignedIn) return;
    getMyLayoutsAction().then(setMine, () => setError(LOAD_ERROR));
  }, [isSignedIn]);

  useEffect(() => {
    if (!isSupabaseConfigured()) return;
    let isStale = false;
    const handle = setTimeout(
      async () => {
        try {
          const { posts, hasMore } = await searchPostsAction(
            "layout",
            query,
            0,
          );
          if (isStale) return;
          setFound({ query, posts: posts as LayoutPostSummary[], hasMore });
          setError(null);
        } catch {
          if (!isStale) setError(LOAD_ERROR);
        }
      },
      query ? 300 : 0,
    );
    return () => {
      isStale = true;
      clearTimeout(handle);
    };
  }, [query]);

  const add = async (id: string) => {
    setIsAdding(true);
    setError(null);
    const layout = await getLayoutAction(id).catch(() => null);
    setIsAdding(false);
    setError(
      layout
        ? onAdd(layout)
        : "Couldn't add this layout. It may have been removed.",
    );
  };

  const term = query.trim().toLowerCase();
  const matches = ({ name }: { name: string }) =>
    name.toLowerCase().includes(term);
  const myIds = new Set(mine?.map(({ id }) => id));
  const isSearching = found?.query !== query;

  const postRow = (post: LayoutPostSummary) => (
    <LayoutRow
      key={post.id}
      name={post.name}
      note={`${post.keyCount} keys, by ${post.ownerDisplayName ?? "Unknown"}`}
      isOfficial={post.isOfficial}
      disabled={isAdding}
      onSelect={() => add(post.id)}
    />
  );

  return (
    <ModalShell>
      <h3 className="mb-1 text-[17px] font-semibold">Add a layout</h3>
      <p className="mb-3 text-mute">The diagram gets its own copy.</p>
      <input
        autoFocus
        type="text"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        aria-label="Search layouts"
        placeholder="Search layouts"
        className={`${inputClasses} w-full`}
      />

      {error && (
        <p role="alert" className="mt-2 text-danger">
          {error}
        </p>
      )}

      <div className="mt-3 flex h-80 flex-col gap-3 overflow-y-auto">
        {matches(QWERTY_US_80) && (
          <LayoutGroup title="Standard">
            <LayoutRow
              name={QWERTY_US_80.name}
              disabled={isAdding}
              onSelect={() => setError(onAdd(QWERTY_US_80))}
            />
          </LayoutGroup>
        )}

        {isSignedIn && (
          <LayoutGroup title="Your layouts">
            {mine === null ? (
              !error && <Note>Loading…</Note>
            ) : mine.some(matches) ? (
              <ShortList key={term} items={mine.filter(matches).map(postRow)} />
            ) : (
              <Note>{term ? "None match." : "None yet."}</Note>
            )}
          </LayoutGroup>
        )}

        {isSupabaseConfigured() && (
          <LayoutGroup title="Public layouts">
            {isSearching ? (
              !error && <Note>Loading…</Note>
            ) : (
              <>
                {found.posts.length === 0 && <Note>None found.</Note>}
                <ShortList
                  key={found.query}
                  items={found.posts
                    .filter(({ id }) => !myIds.has(id))
                    .map(postRow)}
                  end={found.hasMore && <Note>Search to find more.</Note>}
                />
              </>
            )}
          </LayoutGroup>
        )}
      </div>

      <div className="mt-4 flex justify-between gap-1.5">
        <Button
          disabled={isAdding}
          onClick={() => fileInputRef.current?.click()}
        >
          Import from file
        </Button>
        <Button onClick={onCancel}>Cancel</Button>
      </div>
      <FileInput
        inputRef={fileInputRef}
        label="Layout file"
        onFile={(file) =>
          importJsonFile({
            file,
            kind: "layout",
            schema: LayoutSchema,
            onLoad: (layout) => setError(onAdd(layout)),
            onError: setError,
          })
        }
      />
    </ModalShell>
  );
}

function LayoutGroup({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <section>
      <h4 className="font-semibold">{title}</h4>
      <div className="mt-1 flex flex-col gap-1">{children}</div>
    </section>
  );
}

/** Shows the first few items, and the rest and `end` on request. */
function ShortList({ items, end }: { items: ReactNode[]; end?: ReactNode }) {
  const [isExpanded, setIsExpanded] = useState(false);
  if (isExpanded || items.length <= SHORT_LIST) {
    return (
      <>
        {items}
        {end}
      </>
    );
  }
  return (
    <>
      {items.slice(0, SHORT_LIST)}
      <Button className="self-start" onClick={() => setIsExpanded(true)}>
        Show {items.length - SHORT_LIST} more
      </Button>
    </>
  );
}

function Note({ children }: { children: ReactNode }) {
  return <p className="text-mute">{children}</p>;
}

function LayoutRow({
  name,
  note,
  isOfficial,
  disabled,
  onSelect,
}: {
  name: string;
  note?: string;
  isOfficial?: boolean;
  disabled: boolean;
  onSelect: () => void;
}) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onSelect}
      className="rounded bg-soft px-2.5 py-1.5 text-left wrap-anywhere not-disabled:hover:bg-soft-hover disabled:opacity-50"
    >
      <span className="flex flex-wrap items-center gap-x-2 font-medium">
        {name}
        {isOfficial && <Badge>Official</Badge>}
      </span>
      {note && <span className="text-mute">{note}</span>}
    </button>
  );
}
