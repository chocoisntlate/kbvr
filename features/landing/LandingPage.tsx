import Link from "next/link";
import { INTRODUCTION_DIAGRAM } from "@/examples/default.diagram";
import { Keyboard } from "@/features/keyboard/Keyboard";
import { KeyboardContextProvider } from "@/features/keyboard/KeyboardContext";
import { buttonClasses } from "@/features/ui/buttonClasses";

// The rest of the introduction explains the editor, which isn't on this page.
const DEMO_DIAGRAM = {
  ...INTRODUCTION_DIAGRAM,
  layouts: undefined, // the standard one, without the mouse keys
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
        <div className="flex flex-wrap items-center gap-x-2 gap-y-2">
          <p className="mr-2 max-w-[34ch] text-mute">
            Take the tour in the intro diagram, or look at what others have
            made.
          </p>
          <Link href="/editor" className={buttonClasses({ tone: "primary" })}>
            Intro Diagram
          </Link>
          <Link href="/browse" className={buttonClasses()}>
            Browse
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
          <h2 className="text-[17px] font-semibold">What&apos;s a diagram?</h2>
          <p className="mt-1 max-w-[65ch]">
            A set of keybinds, together with the keyboard layouts to show them
            on. If a diagram has no layout, kbvr shows it on QWERTY US 80%.
          </p>
          <p className="mt-2 max-w-[65ch]">
            It&apos;s all one JSON file that you can import and export. You can
            build it in the editor or{" "}
            <Link href="/ai" className="font-medium text-accent underline">
              have an AI write it
            </Link>
            .
          </p>
        </section>

        <section>
          <h2 className="text-[17px] font-semibold">Why?</h2>
          <p className="mt-1">I wanted:</p>
          <ul className="mt-1 flex max-w-[65ch] list-disc flex-col gap-1 pl-5">
            <li>
              A tool that helps me pick custom shortcuts for the applications I
              use, and visually see which keys are taken and which are still
              available.
            </li>
            <li>
              A cooler reference for other people&apos;s shortcuts, or the
              default ones of an application.
            </li>
          </ul>
        </section>
      </div>
    </>
  );
}

function Initial({ children }: { children: string }) {
  return <span className="text-accent">{children}</span>;
}
