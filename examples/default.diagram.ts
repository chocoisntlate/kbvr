import { Diagram } from "@/features/spec/diagramSchema";
import mouseLayout from "./us-qwerty-80-mouse.json";

export const INTRODUCTION_DIAGRAM: Diagram = {
  name: "Introduction Diagram",
  description: "Start by hovering over the number keys!",
  layouts: [mouseLayout],
  shortcuts: [
    {
      keys: ["1"],
      description: [
        "👋 Hello! Welcome to the introduction diagram. Go through the number keys from left to right for a tour.",
      ],
    },
    {
      keys: ["2"],
      description: [
        'ℹ️ "Diagrams" are groups of related keybinds that are displayed on a keyboard "Layout".',
      ],
    },
    {
      keys: ["3"],
      description: [
        "❓ Shortcuts display their descriptions when they are within one key press of completion.",
      ],
    },
    {
      keys: ["4"],
      description: [
        "↙️ Try clicking the bottom-left 'Ctrl' key to review common Google Chrome shortcuts inside this diagram. Click it again to let go.",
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
        "🗨️ To explore a diagram, point at the shortcuts in the list below the keyboard, or search them. Click one to hold its keys.",
      ],
    },
    {
      keys: ["7"],
      description: [
        "✏️ Click any key to see, edit and add its keybinds in the panel on the right. Edits show right away, but are only kept once you save.",
      ],
    },
    {
      keys: ["8"],
      description: [
        "⌨️ Use the Layout menu above the keyboard to show a diagram on another keyboard. You can add several layouts, change them and pick which one opens first.",
      ],
    },
    {
      keys: ["9"],
      description: [
        "🔖 On someone else's diagram, Bookmark adds it to your library, and Save a copy makes your own version to edit.",
      ],
    },
    {
      keys: ["0"],
      description: [
        "🗂️ Diagrams for apps like Vim can have modes. They get tabs above the keyboard: press 1 to 9 to pick one, or 0 to see them all.",
      ],
    },
    {
      keys: ["minus"],
      description: [
        "📦 A diagram is one JSON file, including its layouts. Import and export it with the buttons at the top, or edit it right here in the JSON editor.",
      ],
    },
    {
      keys: ["equals"],
      description: [
        "🤖 Don't want to type it all in? The home page links to a prompt that lets any AI turn a list, a config file or a screenshot into a diagram.",
      ],
    },
    {
      keys: ["mouse-4"],
      description: [
        "🖱️ Mouse buttons and the wheel can have keybinds too. They are keys of this diagram's layout, like all the others.",
      ],
    },
    { keys: ["esc"], description: ["Reset the held keys"] },
    { keys: ["s"], description: ["Jump to the shortcut search"] },
    {
      keys: ["arrow-down"],
      description: [
        "In the search: go through the results. The other arrow keys work too",
      ],
    },
    {
      keys: ["enter"],
      description: ["In the search: hold the keys of the picked result"],
    },
    { keys: ["a"], description: ["Add a keybind to the selected key"] },
    { keys: ["e"], description: ["Edit the open keybind"] },
    { keys: ["j"], description: ["Show or hide the JSON editor"] },
    { keys: ["ctrl-left"], description: ["🎯 Click me"] },
    { keys: ["ctrl-left", "shift-left"], description: ["🎯 Click me"] },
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
      // Two actions, to show what that looks like.
      description: ["Save page", "In kbvr: save the diagram"],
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
  ],
};
