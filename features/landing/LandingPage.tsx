import type { ReactNode } from "react";
import Link from "next/link";
import { INTRODUCTION_DIAGRAM } from "@/examples/default.diagram";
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
          <h2 className="text-[17px] font-semibold">How it works</h2>
          <dl className="mt-1 flex max-w-[65ch] flex-col gap-3">
            <Idea title="A diagram is a set of keybinds">
              It says which keys do what in an app, a game or anything else. A
              keybind can be one key or a combination like Ctrl + Shift + T, and
              it can belong to a mode, like Normal and Insert in Vim.
            </Idea>
            <Idea title="A layout is a keyboard">
              It says which keys there are, where they sit, how wide they are
              and what is printed on them.
            </Idea>
            <Idea title="A diagram is shown on a layout">
              The two are separate, so the same keybinds can be shown on
              different keyboards. A diagram can include the layouts it is meant
              for, and opens on the first one. Without any, it opens on a
              standard QWERTY keyboard.
            </Idea>
            <Idea title="Keys show what you can press next">
              A keyboard has room for only so much text, so each key shows what
              it does together with the keys you are holding. Hold Ctrl, and you
              see the Ctrl shortcuts.
            </Idea>
            <Idea title="Everything is a JSON file">
              You can export a diagram, change it in any editor and import it
              again. You can also{" "}
              <Link href="/ai" className="font-medium text-accent underline">
                have an AI write one
              </Link>{" "}
              from a list, a config file or a screenshot.
            </Idea>
          </dl>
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
      </div>
    </>
  );
}

function Idea({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div>
      <dt className="font-semibold">{title}</dt>
      <dd>{children}</dd>
    </div>
  );
}

function Initial({ children }: { children: string }) {
  return <span className="text-accent">{children}</span>;
}
