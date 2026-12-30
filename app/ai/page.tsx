import { readFile } from "node:fs/promises";
import path from "node:path";
import Link from "next/link";
import type { Metadata } from "next";
import { QWERTY_US_80 } from "@/examples/default.layout";
import { CopyPromptButton } from "@/features/ai/CopyPromptButton";
import { withLayoutKeys } from "@/features/ai/withLayoutKeys";
import { getDefaultLayout } from "@/features/posts/queries";
import { PageMain } from "@/features/ui/PageMain";

// The key IDs depend on who is signed in.
export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Make a diagram with AI",
  description:
    "Turn a list, a config file, a screenshot or just an app's name into a keyboard shortcut diagram with any AI.",
};

export default async function AiPage() {
  const [template, defaultLayout] = await Promise.all([
    readFile(path.join(process.cwd(), "PROMPT.md"), "utf8"),
    getDefaultLayout(),
  ]);
  const layout = defaultLayout?.data ?? QWERTY_US_80;
  const prompt = withLayoutKeys(template, layout);

  return (
    <PageMain title="Make a diagram with AI">
      <ol className="flex max-w-[65ch] list-decimal flex-col gap-2 pl-5">
        <li>Copy the prompt and paste it into any AI chat.</li>
        <li>
          Add what you have at the end: a list, notes, a config file, a
          screenshot, or just an app&apos;s name. Then send it.
        </li>
        <li>
          Open a{" "}
          <Link
            href="/editor?new=1"
            className="font-medium text-accent underline"
          >
            new diagram
          </Link>{" "}
          and add the JSON you get back. Either save it as a .json file and
          choose Import, then Diagram, or open the JSON editor and replace all
          of its text.
        </li>
      </ol>

      <CopyPromptButton prompt={prompt} />

      <section>
        <h2 className="text-[17px] font-semibold">The prompt</h2>
        <p className="text-mute">Made for the layout {layout.name}</p>
        <pre
          tabIndex={0}
          aria-label="The prompt"
          className="mt-2 max-h-96 overflow-y-auto rounded bg-soft px-3 py-2.5 font-sans whitespace-pre-wrap wrap-anywhere"
        >
          {prompt}
        </pre>
      </section>
    </PageMain>
  );
}
