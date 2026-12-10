# Code guide: what every part does

Use this to explain the project in judging round 2. The site is **3 files**: `index.html` (what's on the page), `style.css` (how it looks), `script.js` (what it does). There are no libraries and no build step. The map is SVG and the dose card is `<canvas>`, both built into every browser.

**One-sentence version:** the HTML is the skeleton, the CSS is the paint, and the JavaScript fills the skeleton with data and reacts when you click.

---

## 1. `index.html`: the skeleton

| Part | What it does |
|---|---|
| `<head>` | The page title, the tab icon, and the link to `style.css`. |
| `<header>` with 6 `.tab` buttons | The navigation. Each button has `data-view="..."`, which tells the JavaScript which section to show. |
| `<section id="view-feed">` | **Reports** page: the form, the search/filter bar, and an empty `<ul id="gram-list">` that JavaScript fills. |
| `<section id="view-spots">` | **Hot Spots** page: an empty `<svg id="spots-map">` for the map and two empty chart boxes. |
| `<section id="view-sim">` | **Simulator** page: scenario buttons, a road dropdown, three sliders, the fold-out `<details>` "under the hood" panel, result boxes, the map, a chart box, and the "play the morning" animation. |
| `<section id="view-pledge">` | **Pledge** page: the tipping-point box with its progress bar, and an empty list of pledge cards. |
| `<dialog id="dose-dialog">` | The pop-up for the "morning dose" card. It holds an empty `<canvas>` that JavaScript draws on. |
| `<footer>` | The "Reset demo data" link. |
| `<section id="view-facts">` | **Facts** page: an empty grid of flip cards. |
| `<section id="view-about">` | **Why?** page: plain text explaining the idea. |
| `<script src="script.js">` at the very bottom | Loaded last so every element above already exists when the script looks for it. |

**Key idea:** most of the page starts *empty*. The JavaScript draws the content. Only one `.view` section is visible at a time (the one with the class `active`).

---

## 2. `style.css`: the paint

| Part | What it does |
|---|---|
| `:root { --green, --brick, ... }` | Colour variables defined once and used everywhere. Changing `--green` recolours the whole site. |
| `.view { display: none }` and `.view.active { display: block }` | This is how the tabs work. JavaScript moves the `active` class and CSS does the showing and hiding. |
| `.card`, `.btn`, `.chip` | Reusable looks for boxes, buttons and little tags. |
| `.gram.heavy` | The red left border on heavy reports. |
| `.bar-fill` | The bars in the charts. JavaScript sets each bar's `width`, and CSS animates it with `transition`. |
| `.col-chart`, `.col-bar` | The two-bars-per-time chart in the simulator. JavaScript sets each bar's `height`. `align-items: flex-end` makes them grow up from the bottom. |
| `.lane` | The grey "road" that the car icons are drawn on. |
| `.flip`, `.flip-inner`, `.face` | The flip cards. `rotateY(180deg)` turns the card, and `backface-visibility: hidden` hides whichever side faces away. |
| `.map`, `.map-road`, `.map-pin`, `.sim-shape` | The SVG maps. In SVG, `stroke` is the colour of a line and `fill` is the inside of a shape. |
| `.vc-track`, `.vc-limit` | The V/C bars in the "under the hood" panel. The dashed `.vc-limit` line sits at 66.67% because the bar runs from 0 to 1.5, and 1.0 ÷ 1.5 = 0.667. |
| `.dose-dialog::backdrop` | The dark see-through layer behind the pop-up. |
| `@media (max-width: 520px)` | Phone layout: the result boxes stack in one column. |

---

## 3. `script.js`: the brain (12 numbered sections)

### Section 1: Constant data
Lists that never change while the site runs.
- `CATEGORIES`, `ROADS`: fill the dropdowns.
- `SEED_GRAMS`: the sample reports (demo content we wrote).
- `SIM_ROADS`: each simulator road has a `capacity` (cars it can pass in 15 minutes) and `arrivals` (cars arriving in each 15-minute slot from 6:00 to 10:00). **These are our estimates.**
- `SIM_MAP_IDS`, `SIM_BADGES`: where each simulator road sits on the map.
- `PRESETS`: the one-click Milton scenarios. Each one is just a road and three slider values.
- `PLEDGES`, `SEED_PLEDGE_COUNTS`, `TIPPING_SHARE` (5%): the pledge cards, demo counts and the tipping point.
- `MAP_ROADS`, `MAP_PINS`: the map. Each road is a straight line from one `[x, y]` point to another on a 600 × 380 grid (y goes *down* the page). It's a simple drawing, not to scale.
- `FACTS`: the flip-card text, each with its source.

### Section 2: State
The data the app is using *right now*: `grams`, `myVotes`, `pledgeCounts`, `myPledges`. Everything on screen is drawn from these variables.

### Section 3: Saving and loading
- `save()` turns the variables into text with `JSON.stringify` and stores them in `localStorage` (the browser's small built-in storage).
- `loadGrams()` etc. read them back with `JSON.parse`. On the first visit there's nothing saved, so they fall back to the sample data.
- This is why your posts survive a refresh. It is also why they only exist **in your own browser**.

### Section 4: Helpers
Small tools used everywhere.
- `el(tag, className, text)` builds one HTML element. It sets the text with `textContent`, **not** `innerHTML`, so anything a user types is shown as plain text and can't inject code.
- `svgEl(tag, attrs, parent)` is the same idea for SVG shapes. SVG needs `createElementNS` with the SVG "namespace", or the browser won't draw it.
- `clockTime(516)` turns minutes since midnight into `"8:36"`.
- `setText(id, text)`, `addUp(list)`, `biggest(list)`, `timeAgo(timestamp)`, `fillSelect(...)`, `withCommas(4320)` → `"4,320"`.

### Section 5: Reports feed (`renderFeed`)
Three steps: **filter** (search box + category), **sort** (heaviest or newest), **draw** (one `<li>` per report via `makeGramItem`). Whenever data changes, we redraw the list from scratch.

### Section 6: Report actions
- `toggleVote(id)`: +1 mg, or take it back. `myVotes` remembers what this browser voted on, so you can't vote twice.
- `handleSubmit`: reads the form, builds a new gram object, saves it and redraws. `event.preventDefault()` stops the browser from reloading the page.

### Section 7: Hot Spots (`weightBy`, `renderChart`)
- `weightBy("road")` adds up the weight of every report per road and returns a sorted list.
- `renderChart` draws one bar per row. The longest bar is 100% wide, and every other bar is `value / max * 100` percent.
- `drawBaseMap(svg)` draws the plain map: a `<line>` per road, the road names, the 401 interchanges and the GO station. Both maps start from it.
- `renderSpotsMap()` adds a pin per road. The radius is `7 + √weight × 2.2`. We use the **square root** so the pin's *area* grows with the weight: a road with 4× the weight gets a pin 2× as wide, not 4× (which would cover the map). Clicking a pin puts the road name in the Reports search box and switches tab.

### Section 8: The simulator (the core idea)
**`simulate(arrivals, capacity)` is the whole model.** Go through the morning one 15-minute slot at a time:

```
queue = queue + cars_arriving - capacity     (never below 0)
```

Cars that can't get through wait, and they're still there in the next slot. That's what a traffic jam is.

**Worked example, Derry Rd at 8:00** (slot 8):
- 540 cars arrive and the road passes 450, so 90 cars are added to the line.
- The line was already 140 cars from earlier, so it's now 230.
- It stays above zero until 9:29 AM, even though the arrivals drop after 8:00. The jam outlasts the peak.

Other functions:
- `applyChanges(road, carpool, active, shift)` makes a new `arrivals` list for "with small changes."
  - *Walk/bike/bus %*: those cars leave the road.
  - *Carpool %*: two people share one car, so the cars from this group are halved.
  - *Shift %*: in slots that are over capacity, that share of cars moves 30 minutes (2 slots) earlier or later, half each way.
- `hoursLost(queues)`: add up the cars waiting in every slot, then multiply by 15 minutes. This is the **total** time lost by **all** drivers together, not per person. For Derry it's 1,420 cars × 0.25 h = 355 h.
- `longestWait`: biggest queue ÷ capacity × 15 minutes. If 300 cars are ahead of you and 450 pass per slot, you wait 300/450 of 15 minutes = 10 minutes.
- `jamClearMinute`: the exact minute the line hits 0. On Derry Rd, the last slot with a line ends at 9:15 with 140 cars left. From 9:15 to 9:30 the road passes 450 but only 300 arrive, so the line shrinks by 150 per 15 minutes. 140 ÷ 150 × 15 = 14 minutes after 9:15, which is **9:29 AM**. `clearHeadline` turns two of these into *"The jam clears at 9:11 AM instead of 9:29 AM: 18 minutes sooner."*
- `renderSim()`: reads the sliders, runs the model **twice** (today vs. with changes), and writes the numbers, the headline, the equations, the map, the chart and the lanes.
- `renderMath()`: the "under the hood" panel. It shows the real numbers for the busiest 15 minutes:
  1. **The queue equation** with numbers filled in, e.g. `140 + 540 − 450 = 230 cars`. This is the only formula that produces our results.
  2. **V/C**, volume ÷ capacity: `540 ÷ 450 = 1.20`. Over 1.0, a line forms.
  3. **The BPR formula**, `1 + 0.15 × (V/C)⁴`, the standard planning formula, shown as a cross-check only.
- `renderSimMap()`: runs the model for **every** simulator road with the current sliders and colours each one by its longest wait. `waitColour()` slides the HSL hue from 140 (green, 0 min) to 10 (red, 10+ min), so even a small slider move visibly changes the colour.
- `applyPreset()`: sets the road dropdown and the three sliders, then calls `renderSim()`. A preset is nothing more than four numbers.
- `renderSimChart()` and `drawLane()`: the chart and the animated lanes. `togglePlay()` moves the time slider forward every 700 ms using `setInterval`.

### Section 9: Pledges
- `renderPledges` draws a card per pledge and adds `count × tripsPerWeek` to get the total trips taken out of the jam. `togglePledge` adds or removes this browser's pledge, and a new pledge opens its dose card.
- `tippingGoal()`: all the morning car trips on the five simulator roads × 5 weekdays × 5% = about 4,320 trips a week. `tippingExample()` runs the simulator with 5% fewer cars on Derry Rd to write the sentence under it, so that sentence always matches the model.
- `hoursSavedPerTrip(road)`: run the model twice, once normally and once with **one car fewer** in the busiest 15 minutes, and subtract. That one car would have sat in the line in every slot until the jam cleared, so removing it saves everyone behind it some time. On Derry Rd it's 1.25 hours per trip. The dose card multiplies that by the pledge's trips per week.
- `drawDoseCard()`: draws the prescription label on a `<canvas>` with `fillRect`, `arc` and `fillText`. We draw at twice the size so the downloaded PNG is sharp. `wrapText()` breaks long text into lines by measuring each word with `measureText`. `canvas.toDataURL("image/png")` turns the drawing into an image the Download link can save.

### Section 10: Fact cards
`renderFacts` builds the flip cards. Clicking one toggles the `flipped` class, and CSS does the turning.

### Section 11: Tabs (`showView`)
Removes `active` from every section and tab, then adds it to the one you picked.

### Section 12: Start-up (`init`)
Runs once when the page loads: fills the dropdowns, attaches every click/input listener, and draws every page for the first time. `resetDemo` wipes `localStorage` and restores the sample data.

---

## Likely judge questions

**Why does a small change fix so much?** Near the limit, the line is made of the *extra* cars. In the Derry example the road can pass 450 per slot but up to 540 want to. Removing about 10% of cars at the peak makes arrivals roughly match capacity, so the line barely forms.

**Is the 85% number real?** It's a result of **our estimated inputs**, not a measurement. What's real is the *shape*: a road past its limit makes a line that grows quickly, so a small cut helps a lot. We say that on the page. The capacity of 450 per 15 minutes comes from the standard traffic-engineering figure of about 1,900 cars per hour of green per lane, roughly 45% of the time green, over two lanes.

**What's missing from the model?** Drivers who change routes, cars leaving the line because of a crash, traffic lights that change timing, and people who start driving *because* the road clears (induced demand). It's a simplified model on purpose, so we can explain every line.

**Where is the data stored?** In the browser's `localStorage`. Each person only sees their own reports and pledges. A real version would need a shared database. The footer's "Reset demo data" link clears it.

**Why doesn't V/C drop below 1.0 when the jam mostly goes away?** V/C is only the busiest 15 minutes. The line is built from the *extra* cars in every over-the-limit slot added together. At 5% fewer cars on Derry Rd, V/C only goes from 1.20 to 1.14, but there are fewer slots over the limit (6 → 4) and each one adds fewer cars, so the total waiting halves.

**Why a drawn map instead of Google Maps or Leaflet?** It needs no internet connection or library, and we can explain every line: each road is one `<line>` between two points.

**Is the dose card's number real?** It's the simulator's estimate using our demo road numbers: one car fewer in the busiest 15 minutes, times the trips per week.

**Why `textContent` instead of `innerHTML`?** `textContent` treats everything as plain text, so someone typing `<script>` can't run code on the page.

**How does sorting work?** `sort((a, b) => b.weight - a.weight)`: when the result is positive, `b` goes first, so the heaviest is first.

**What would you build next?** A shared database so everyone sees the same reports (and judges' phones could post live), real traffic counts from Halton Region's published data, and a real street map.
