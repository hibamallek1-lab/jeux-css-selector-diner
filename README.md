# Jeux CSS Selector Diner

A small browser game for practicing CSS selectors: type a selector into the editor, serve the right plates on the table, and move on to the next level.

Built with plain HTML, CSS and JavaScript — no frameworks, no build step, no dependencies.

## Play

Open `index.html` in a browser, or serve the folder locally:

```bash
python3 -m http.server 8000
# then visit http://localhost:8000
```

You can also jump straight to a level with `?level=12` (1–26).

## How it works

- Each level shows a table with plates, bentos and food items, plus a task like *"Select the pickles that come immediately after an apple."*
- Type a selector in the `style.css` editor. Matching items light up live as you type.
- Press **Enter** (or click **Check**) to serve your answer. Wrong picks get red rings, missed items get dashed green rings.
- Hover any item to see its HTML markup; the `table.html` panel shows the full markup of the current table.
- The cheat sheet on the right lists every selector used in the game — click an example to drop it into the editor.
- Progress (solved levels, current level) is saved in `localStorage`. Use **Levels** to jump around or reset progress.

## Levels (26)

1. Element selector — `plate`
2. ID selector — `#fancy`
3. Class selector — `.small`
4. Element + class — `orange.small`
5. Descendant selector — `#fancy apple`
6. Child combinator — `plate > pickle`
7. Universal selector — `*`
8. Adjacent sibling — `apple + pickle`
9. General sibling — `apple ~ pickle`
10. `:first-child`
11. `:last-child`
12. `:nth-child()`
13. `:nth-child(even)`
14. `:first-of-type`
15. `:last-of-type`
16. `:nth-of-type()`
17. `:only-child`
18. `:empty`
19. `:not()`
20. Attribute presence — `[spicy]`
21. Attribute value — `[size="large"]`
22. Attribute prefix — `[name^="sour"]`
23. Attribute contains — `[name*="dill"]`
24. Combo challenge — `#fancy pickle.small`
25. `:nth-child(3n)`
26. Final boss — `pickle[spicy]:not(#fancy pickle)`

## Files

- `index.html` — page structure, editor, panels and modals
- `styles.css` — diner theme, CSS-drawn plates and food, highlight rings, responsive layout
- `levels.js` — all 26 level definitions (task, table markup, answer, solution, hint)
- `app.js` — game logic: live matching, answer checking, rings, hints, progress and modals
