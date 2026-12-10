# Miligram

**Milton, in small doses.** Our entry for Milton HaCKSS, on the theme *Reimagining Milton*.

Miligram (*Mil*ton + *gram*) is a community board for Milton's small problems. Residents post short notes called **grams** about things like a missed bus connection, an unsafe crosswalk, or a hidden trail. When someone has the same problem, they press **+1 mg** to add weight to the gram. The heaviest problems rise to the top, so the town can see what matters to the most people.

## Features
- **The Feed:** post grams (140 characters max), give each one a category and a neighbourhood, add weight with +1 mg, and search, filter and sort them.
- **The Scale:** bar charts that show how much weight has piled up in each neighbourhood and each category.
- **Field Guide:** flip cards with local tips for people who are new to Milton.
- **Saved in the browser:** grams and votes are stored in `localStorage`, so they're still there after a refresh.

## Files
| File | What it does |
|---|---|
| `index.html` | Page structure: header, tabs and the four views |
| `style.css` | All styling. The colours are inspired by the escarpment and downtown brick |
| `script.js` | All the logic, split into numbered sections with comments |
| `IDEAS.md` | Our brainstorm and ideas for features we could add |

## Running it
You don't need to build anything. Open `index.html` in a browser.

### Hosting on CodeStudio (fastest way)
1. Open [`codestudio/index.html`](codestudio/index.html) on GitHub and click **Copy raw file**.
2. In CodeStudio, open the project's `index.html`, select everything, and paste. That one file contains all the HTML, CSS and JS.
3. Clear out the project's CSS and JS files, or delete them, so old code can't interfere.
4. Run, then Publish or Share.

`codestudio/index.html` is **generated**. Make your edits in `index.html`, `style.css` and `script.js`, then run `python3 tools/bundle.py` to rebuild it.

## Explaining the code (judging round 2)
`script.js` is split into numbered sections, so you can walk through it in order:
1. **Constant data:** categories, neighbourhoods, sample posts and guide cards.
2. **State:** `grams` and `myVotes`.
3. **Saving and loading:** `localStorage` with `JSON.stringify` and `JSON.parse`.
4. **Helpers:** `timeAgo`, `fillSelect`, and `el` (which uses `textContent` so posts can't inject HTML).
5. **Feed:** filter, then sort, then draw.
6. **Actions:** voting and posting.
7. **Scale:** `weightBy` groups the weights and `renderChart` draws the bars.
8. **Field guide:** the flip cards.
9. **Tabs:** switching between views.
10. **init:** fills the dropdowns, connects the events, and draws the first screen.

> The sample posts and guide facts are demo content. Check them before you present.

## Questions the judges might ask
- **Where is the data stored?** In the browser's `localStorage`. `save()` turns the array into text with `JSON.stringify`, and `loadGrams()` turns it back with `JSON.parse`.
- **Why can't someone vote twice?** Each browser keeps a list called `myVotes`. If a gram's id is already in it, clicking again takes the vote back.
- **How does sorting work?** `sort((a, b) => b.weight - a.weight)`. When the result is positive, `b` goes before `a`, so the heaviest gram ends up first.
- **How are the bars drawn?** Each bar is just a `div`. Its width is `value / max * 100` percent, so the heaviest group fills the whole track.
- **Why `textContent` and not `innerHTML`?** With `textContent`, anything someone types is shown as plain text, so they can't sneak code into the page.
- **What would you add next?** A real shared database so everyone sees the same grams. Right now each browser only sees its own. After that, the ideas in `IDEAS.md`.
