import { Diagram } from "@/features/spec/diagramSchema";

export const INTRODUCTION_DIAGRAM: Diagram = {
  name: "Introduction Diagram",
  description: "Start by hovering over the number keys!",
  shortcuts: [
    {
      keys: ["ctrl-left", "w"],
      description: ["Close Tab"],
    },
    {
      keys: ["ctrl-left", "tab"],
      description: ["Next Tab"],
    },
    {
      keys: ["ctrl-left", "n"],
      description: ["New Window"],
    },
    {
      keys: ["ctrl-left", "f"],
      description: ["Find"],
    },
    {
      keys: ["ctrl-left", "r"],
      description: ["Refresh"],
    },
    {
      keys: ["ctrl-left", "l"],
      description: ["Address Bar"],
    },
    {
      keys: ["ctrl-left", "p"],
      description: ["Print"],
    },
    {
      keys: ["ctrl-left", "s"],
      description: ["Save"],
    },
    {
      keys: ["ctrl-left", "a"],
      description: ["Select All"],
    },
    {
      keys: ["ctrl-left", "c"],
      description: ["Copy"],
    },
    {
      keys: ["ctrl-left", "v"],
      description: ["Paste"],
    },
    {
      keys: ["ctrl-left", "x"],
      description: ["Cut"],
    },
    {
      keys: ["ctrl-left", "z"],
      description: ["Undo"],
    },
    {
      keys: ["ctrl-left", "equals"],
      description: ["Zoom In"],
    },
    {
      keys: ["ctrl-left", "minus"],
      description: ["Zoom Out"],
    },
    {
      keys: ["ctrl-left", "0"],
      description: ["Reset Zoom"],
    },
    {
      keys: ["ctrl-left", "d"],
      description: ["Bookmark"],
    },
    {
      keys: ["ctrl-left", "shift-left", "n"],
      description: ["Incognito"],
    },
    {
      keys: ["ctrl-left", "shift-left", "tab"],
      description: ["Previous Tab"],
    },
    {
      keys: ["ctrl-left", "shift-left", "b"],
      description: ["Bookmarks Bar"],
    },
    {
      keys: ["ctrl-left", "shift-left", "delete"],
      description: ["Clear Data"],
    },
    {
      keys: ["ctrl-left", "shift-left", "i"],
      description: ["DevTools"],
    },
    {
      keys: ["esc"],
      description: ["Reset the held keys"],
    },
    {
      keys: ["s"],
      description: ["Jump to the shortcut search"],
    },
    {
      keys: ["j"],
      description: ["Show or hide the JSON editor"],
    },
    {
      keys: ["a"],
      description: ["Add a keybind to the selected key"],
    },
    {
      keys: ["e"],
      description: ["Edit the open keybind"],
    },
    {
      keys: ["ctrl-left"],
      description: ["🎯 Click me"],
    },
    {
      keys: ["1"],
      description: ["👋 Hello! Welcome to the introduction diagram."],
    },
    {
      keys: ["ctrl-left", "shift-left"],
      description: ["🎯 Click me"],
    },
    {
      keys: ["3"],
      description: [
        "❓ Shortcuts display their descriptions when they are within one key press of completion",
      ],
    },
    {
      keys: ["4"],
      description: [
        "↙️ Try clicking the bottom-left 'Ctrl' key to review common Google Chrome shortcuts inside this diagram",
      ],
    },
    {
      keys: ["2"],
      description: [
        'ℹ️ "Diagrams" are groups of related key-binds that are displayed on a keyboard "Layout". A diagram can include its own layouts: pick or add one in the Layout menu above the keyboard.',
      ],
    },
    {
      keys: ["5"],
      description: [
        "👓 kbvr also has its own set of shortcuts, and they are already visible on this diagram. Try them and see if they work.",
      ],
    },
    {
      keys: ["6"],
      description: [
        "🗨️ To explore a diagram, point at the shortcuts in the list below the keyboard. Click any key to see and edit its keybinds in the panel on the right.",
      ],
    },
  ],
};
