Make a keyboard shortcut diagram from what I give you at the end. It can be anything: a list, notes, a config file, a web page, a screenshot, or just the name of an app. The diagram is one JSON object in exactly this format:

```json
{
  "name": "Example Editor",
  "description": "Common shortcuts for Example Editor",
  "modes": ["normal", "insert"],
  "shortcuts": [
    {
      "keys": ["ctrl-left", "shift-left", "t"],
      "description": ["Reopen closed tab"],
      "mode": "normal"
    },
    {
      "keys": ["shift-left", "slash"],
      "description": ["Show help", "Search backward"],
      "mode": "normal"
    },
    { "keys": ["esc"], "description": ["Leave insert mode"], "mode": "insert" }
  ]
}
```

## Key IDs

Use ONLY these IDs in "keys", spelled exactly like this:

```text
esc f1 f2 f3 f4 f5 f6 f7 f8 f9 f10 f11 f12 print scroll pause
grave 1 2 3 4 5 6 7 8 9 0 minus equals backspace insert home page-up
tab q w e r t y u i o p bracket-left bracket-right backslash delete end page-down
caps a s d f g h j k l semicolon quote enter
shift-left z x c v b n m comma period slash shift-right arrow-up
ctrl-left meta-left alt-left space alt-right fn menu ctrl-right arrow-left arrow-down arrow-right
```

- Ctrl = ctrl-left, Shift = shift-left, Alt or Option = alt-left, Win, Cmd or Super = meta-left. Use the "-right" IDs only if I say the right key.
- Symbols: ` = grave, - = minus, = = equals, [ = bracket-left, ] = bracket-right, \ = backslash, ; = semicolon, ' = quote, , = comma, . = period, / = slash
- Symbols typed with Shift need shift-left and the key they are on: ? = shift-left, slash. + = shift-left, equals. ! = shift-left, 1. But in "Ctrl +" for zooming in, + is just equals.
- "Ctrl+T" means ctrl-left, t, without Shift. Only where case matters, as in Vim, does a lone capital "G" mean shift-left, g.
- Mouse: mouse-left, mouse-right, mouse-middle, mouse-4, mouse-5, wheel-up and wheel-down are also allowed, though they are not in the list above.
- If an ID named in these notes is missing from the list above, use the listed ID for the same key.

## Rules

1. "name": required, at most 100 characters. "description" at the top: optional, at most 500 characters.
2. "keys": 1 to 5 different IDs. Held keys come first and the key pressed last comes last.
3. "description" in a shortcut: always a list, even for one action. 1 to 10 short texts, each at most 500 characters.
4. Never list the same keys twice in the same mode, in any order. Make one shortcut with several descriptions instead.
5. "modes" and "mode": leave both out unless the shortcuts depend on a mode, as in Vim. Every "mode" must be spelled exactly as in "modes". If a shortcut works in several modes, repeat it for each one.
6. Alternatives ("Ctrl+C or Ctrl+Insert") and ranges ("Ctrl+1 to 9") become one shortcut per combination.
7. Keys pressed one after another ("Ctrl+K, then Ctrl+S"): use only the first step as "keys", and start the description with the full sequence: "Ctrl+K, Ctrl+S: Open settings".
8. Skip shortcuts that need a key without an ID, such as the numpad or media keys. Never make up an ID.
9. Include every other shortcut I give you, and don't add your own. If I only name an app, use its default shortcuts that you are sure about, for Windows unless I say otherwise.
10. Use no fields other than the ones in the example.

## If something is missing

- If I gave you no shortcuts and no app you know, or you can't read what I gave you, do not write JSON and do not guess. Tell me what is missing and what to send instead.
- If only some of it is unclear, make the diagram from the rest and list the unclear parts as skipped.

## Answer

Give the complete JSON in one code block. It must be valid JSON: double quotes, no comments, no trailing commas, no "...", and \ written as \\ inside text. Before answering, check every ID against the list and the mouse IDs above. After the code block, list what you skipped and why, if anything. Write nothing else.

## My input

It is below this line or attached.
