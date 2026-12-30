import { Suspense } from "react";
import Link from "next/link";
import { INTRODUCTION_DIAGRAM } from "@/examples/default.diagram";
import { FeaturedDiagrams } from "@/features/landing/FeaturedDiagrams";
import { Keyboard } from "@/features/keyboard/Keyboard";
import { KeyboardContextProvider } from "@/features/keyboard/KeyboardContext";
import { buttonClasses } from "@/features/ui/buttonClasses";

// The rest of the introduction explains the editor, which isn't on this page.
const DEMO_DIAGRAM = {
  ...INTRODUCTION_DIAGRAM,
  shortcuts: INTRODUCTION_DIAGRAM.shortcuts.filter(({ keys }) =>
    keys.includes("ctrl-left"),
  ),
};

export function LandingPage() {
  return (
    <>
      <section className="flex flex-wrap items-center justify-between gap-x-8 gap-y-4 rounded bg-panel px-4 py-5 sm:px-7">
        <div>
          <h1 className="text-[32px] leading-tight font-semibold">
            An Interactive <Initial>K</Initial>ey<Initial>b</Initial>ind{" "}
            <Initial>V</Initial>iewe<Initial>r</Initial>
          </h1>
          <p className="mt-1 text-base text-mute">
            View and build a visual reference for your keybinds.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
          <p className="max-w-[34ch] text-mute">
            Explore the introduction diagram to learn more and try every
            feature.
          </p>
          <Link href="/editor" className={buttonClasses({ tone: "primary" })}>
            Intro Diagram
          </Link>
        </div>
      </section>

      <section
        aria-label="Keyboard"
        className="hidden rounded bg-panel p-3 lg:block"
      >
        <p className="mb-2.5 text-mute">
          Try it: click Ctrl to hold it down and see its Google Chrome
          shortcuts. Click it again to let go.
        </p>
        <KeyboardContextProvider initialDiagram={DEMO_DIAGRAM}>
          <Keyboard />
        </KeyboardContextProvider>
      </section>

      <div className="grid flex-1 content-start gap-x-12 gap-y-7 rounded bg-panel px-4 py-5 sm:px-7 xl:grid-cols-2">
        <section>
          <h2 className="text-[17px] font-semibold">Terminology</h2>
          <p className="mt-1 max-w-[65ch]">
            <b>Diagrams</b> define a collection of keyboard shortcuts, and can
            include the layouts to show them on. It is simply a JSON file that
            can be imported and exported.
          </p>
          <p className="mt-2 max-w-[65ch]">
            <b>Layouts</b> define a physical structure of the keyboard as keys
            arranged in rows. A diagram opens on its first layout, or on a
            standard QWERTY keyboard if it has none.
          </p>
        </section>

        <section>
          <h2 className="text-[17px] font-semibold">Why?</h2>
          <p className="mt-1 max-w-[65ch]">
            The main reason is that I wanted a cooler reference for shortcuts
            that I could refer to, something I could fully customise and change
            however I wanted. Another reason is that when I want to change
            default shortcuts for an application, I want some kind of visual to
            see which keys are taken, how most keys are used, etc. It gives me a
            good idea and helps me decide.
          </p>
        </section>

        <section className="xl:col-span-2">
          <h2 className="text-[17px] font-semibold">Featured Diagrams</h2>
          <p className="text-mute">Diagrams from the community</p>
          <Suspense fallback={<p className="mt-2 text-mute">Loading…</p>}>
            <FeaturedDiagrams />
          </Suspense>
        </section>
      </div>
    </>
  );
}

function Initial({ children }: { children: string }) {
  return <span className="text-accent">{children}</span>;
}
