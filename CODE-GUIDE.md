# Code guide: what every part does

Use this to explain the project in judging round 2. The site is **3 files**: `index.html` (what's on the page), `style.css` (how it looks), `script.js` (what it does). There are no libraries and no build step. The map is SVG and the dose card is `<canvas>`, both built into every browser.

**One-sentence version:** the HTML is the skeleton, the CSS is the paint, and the JavaScript fills the skeleton with data and reacts when you click.

---

## 1. `index.html`: the skeleton

| Part | What it does |
|---|---|
| `<head>` | The page title, the tab icon (a tiny inline picture, so no extra file), and the link to `style.css`. |
| `<header>` with 6 `.tab` buttons | The navigation. Each button has `data-view="..."`, our own label that JavaScript reads as `tab.dataset.view` to know which section to show. |
| `<section id="view-feed">` | **Reports** page: the *Problem in Milton* card, the form, the search/filter bar, and an empty `<ul id="gram-list">` that JavaScript fills. |
| `<section id="view-spots">` | **Hot Spots** page: an empty `<svg id="spots-map">` for the map and two empty chart boxes. |
| `<section id="view-sim">` | **Simulator** page: the Milton scenario buttons, a road dropdown, four quick-fix buttons, three sliders, the fold-out `<details>` "under the hood" panel, result boxes, the map, a chart box, and the "play the morning" animation. |
| `<section id="view-pledge">` | **Pledge** page: the tipping-point box with its progress bar, and an empty list of pledge cards. |
| `<dialog id="dose-dialog">` | The pop-up for the "morning dose" card. It holds an empty `<canvas>` that JavaScript draws on. |
| `<footer>` | The "Reset demo data" link. |
| `<section id="view-facts">` | **Facts** page: an empty grid of flip cards. |
| `<section id="view-about">` | **Why?** page: the idea, a table of how we differ from what exists, and our limits. |
| `<script src="script.js">` at the very bottom | Loaded last. The browser reads top to bottom, so every element already exists when the script looks for it with `getElementById`. |

**Useful HTML attributes if asked:**
- `required` and `maxlength="140"` on the text box are checked by the browser itself (the 140 limit stops typing).
- `aria-label` gives a search box or dropdown a name for screen readers, since it has no visible label.
- `aria-live="polite"` on the simulator headline makes a screen reader read it out when it changes.

**Key idea:** most of the page starts *empty*. The JavaScript draws the content. Only one `.view` section is visible at a time (the one with the class `active`).

---

## 2. `style.css`: the paint

| Part | What it does |
|---|---|
| `:root { --green, --brick, ... }` | Colour variables defined once. Changing `--green` recolours everything green (the header, bars, headings), but not the red, the cream, or the grey road. |
| `.view { display: none }` and `.view.active { display: block }` | This is how the tabs work. JavaScript moves the `active` class and CSS does the showing and hiding. |
| `.card`, `.btn`, `.chip` | Reusable looks for boxes, buttons and little tags. |
| `.gram.heavy` | The red left border on heavy reports. |
| `.bar-fill` | The bars in the charts. JavaScript sets each bar's `width`. The `transition` makes the pledge progress bar slide smoothly. (Hot Spots bars are redrawn from scratch each time, so they just appear at their new length.) |
| `.col`, `.col-bars`, `.col-bar` | The simulator's chart. JavaScript builds one `.col` per time slot, holding two `.col-bar` bars. `.col-bars` uses `align-items: flex-end` so the bars grow up from the bottom, and JavaScript sets each bar's `height`. |
| `.lane` | The grey "road" that the car icons are drawn on. |
| `.flip`, `.flip-inner`, `.face` | The flip cards (below). |
| `.gram-body { min-width: 0 }` and `overflow-wrap: anywhere` | Lets a very long word wrap instead of stretching the page sideways. |
| `.guide-grid { grid-template-columns: repeat(auto-fill, minmax(220px, 1fr)) }` | "Fit as many columns as you can, each at least 220 px wide, and share the leftover space equally." That's what makes the cards re-flow on a phone. |
| `.map`, `.map-road`, `.map-pin`, `.sim-shape` | The SVG maps. In SVG, `stroke` is the colour of a line and `fill` is the inside of a shape. |
| `.vc-track`, `.vc-limit` | The V/C bars in the "under the hood" panel. The dashed `.vc-limit` line sits at 66.67% because the bar runs from 0 to 1.5, and 1.0 ÷ 1.5 = 0.667. |
| `.dose-dialog::backdrop` | The dark see-through layer behind the pop-up. |
| `@media (max-width: 520px)` | Phone layout: the result boxes stack in one column. |

**How a flip card works:** a `.flip` box holds a `.flip-inner`, which holds two `.face` boxes stacked on top of each other (`position: absolute; inset: 0` stretches each to all four edges). The back face is pre-rotated 180°. `backface-visibility: hidden` hides whichever face is turned away. Clicking adds the class `flipped`, and CSS rotates `.flip-inner` 180° with a `transition`.

---

## 3. `script.js`: the brain (12 numbered sections)

### Section 1: Constant data
Lists that never change while the site runs.
- `CATEGORIES`, `ROADS`: fill the dropdowns.
- `SEED_GRAMS`: the sample reports (demo content we wrote).
- `SIM_ROADS`: each simulator road has a `capacity` (cars it can pass in 15 minutes) and `arrivals` (cars arriving in each 15-minute slot from 6:00 to 10:00). **These are our estimates.**
- `SIM_MAP_IDS`, `SIM_BADGES`: where each simulator road sits on the map.
- `SCENARIOS`: the one-click Milton scenarios. Each one is just a road and three slider values.
- `PLEDGES`, `SEED_PLEDGE_COUNTS`, `TIPPING_SHARE` (5%): the pledge cards, demo counts and the tipping point.
- `MAP_ROADS`, `MAP_PINS`: the map. Each road is a straight line from one `[x, y]` point to another on a 600 × 380 grid (y goes *down* the page). It's a simple drawing, not to scale.
- `FACTS`: the flip-card text. 13 of the 15 cards name a source. The other two (*Carpool math* and *How our simulator works*) explain our own math and model.
- Settings like `SLOT_MINUTES = 15`, `SHIFT_SLOTS = 2` (a 30-minute shift is 2 slots) and `PLAY_SPEED`.

### Section 2: State
The data the app is using *right now*:
- the reports, votes and pledges: `grams`, `myVotes`, `pledgeCounts`, `myPledges`;
- for the simulator: `queuesBefore`, `queuesAfter` (cars waiting in each slot) and `playTimer` (the id of the animation timer).

Everything on screen is drawn from these variables plus the slider values.

### Section 3: Saving and loading
- `save()` turns the four saved variables into text with `JSON.stringify` and stores them in `localStorage` (the browser's small built-in storage).
- `readSaved(key, fallback)` reads one item back with `JSON.parse`. If the item is missing, damaged, or the browser blocks storage, it returns the fallback instead of crashing.
- `loadGrams()` and `loadPledgeCounts()` use the saved data if it looks right and otherwise fall back to our sample data. `loadList()` (for what you voted on and pledged) falls back to an empty list.
- This is why posts survive a refresh. It is also why they only exist **in your own browser**.
- If storage is blocked or full, the site still works for that visit; it just can't remember afterwards.

### Section 4: Helpers
Small tools used everywhere.
- `el(tag, className, text)` builds one HTML element. It sets the text with `textContent`, **not** `innerHTML`, so anything a user types is shown as plain text and can't inject code.
- `svgEl(tag, attrs, parent)` is the same idea for SVG shapes. SVG needs `createElementNS` with the SVG "namespace", or the browser won't draw it.
- `clockTime(516)` turns minutes since midnight into `"8:36"`.
- `setText(id, text)`, `addUp(list)`, `biggest(list)`, `timeAgo(timestamp)`, `fillSelect(...)`, `withCommas(4320)` → `"4,320"`.

### Section 5: Reports feed (`renderFeed`)
Three steps: **filter** (search box + category), **sort** (heaviest or newest), **draw** (one `<li>` per report via `makeGramItem`). Whenever data changes, we clear the list and redraw it from the variables.

**Why rebuild the whole list instead of editing one item?** So the screen can never disagree with the data. Every action changes the variables, calls `save()`, then calls a render function. With about ten items nobody can tell it's slower.

### Section 6: Report actions
- `toggleVote(id)`: +1 mg, or take it back. `myVotes` remembers what this browser voted on, so you can't vote twice. (There's no server, so someone could clear their browser data and vote again. That's a limit of a demo.)
- `handleSubmit`: `event.preventDefault()` stops the browser from reloading the page. An empty or spaces-only post shows a message. Otherwise it builds a new gram that starts at 1 mg (your own), saves it, switches to *Newest first*, clears the search and filter so the post is visible, and redraws.

### Section 7: Hot Spots (`weightBy`, `renderChart`)
- `weightBy("road")` adds up the weight of every report per road and returns a sorted list.
- `renderChart` draws one bar per row. The longest bar is 100% wide, and every other bar is `value / max * 100` percent.
- `drawBaseMap(svg)` draws the plain map: a `<line>` per road, the road names, the 401 interchanges and the GO station. Both maps start from it.
- `renderSpotsMap()` adds a pin per road. The radius is `7 + √weight × 2.2`. We use the **square root** so the pin's *area* grows with the weight: a road with 4× the weight gets a pin 2× as wide, not 4× (which would cover the map). Clicking a pin puts the road name in the Reports search box and switches tab.

### Section 8: The simulator (the core idea)
**Time is cut into 15-minute slots.** Slot 0 is 6:00, slot 1 is 6:15, and so on up to 9:45. A slot is named by when it *starts*, and the number we keep for it is the line **at the end of** that slot. So "the 8:00 slot: 230 cars" means 230 cars waiting at about 8:15.

**`simulate(arrivals, capacity)` is the whole model.** Go through the morning one slot at a time:

```
queue = queue + cars_arriving - capacity     (never below 0)
```

Cars that can't get through wait, and they're still there in the next slot. That's what a traffic jam is.

**Worked example, Derry Rd** (capacity 450 per slot):

| Slot | 7:15 | 7:30 | 7:45 | **8:00** | 8:15 | 8:30 | 8:45 | 9:00 | 9:15 |
|---|---|---|---|---|---|---|---|---|---|
| Cars arriving | 460 | 500 | 530 | **540** | 510 | 460 | 400 | 340 | 300 |
| Line at end of slot | 10 | 60 | 140 | **230** | 290 | 300 | 250 | 140 | 0 |

In the 8:00 slot, 540 cars arrive and the road passes 450, so the line grows from 140 to 230. It keeps growing until it peaks at 300 in the 8:30 slot, and the jam outlasts the peak: the arrivals drop after 8:00 but the line only clears at 9:29 AM, during the 9:15 slot.

**Other functions:**
- `applyChanges(road, carpool, active, shift)` makes a new `arrivals` list for "with small changes". It works in this order:
  1. *Walk/bike/bus %*: those drivers' cars leave the road.
  2. *Carpool %*: of the cars that are left, that share of drivers pair up, so those cars are **halved**. A carpool slider of 10% removes only **5%** of the cars.
  3. *Shift %*: in every slot that is over capacity **today**, that share of the cars moves 30 minutes earlier and later, half each way. Some of them land in other busy slots, which is why shifting helps less than removing cars. The total number of cars doesn't change.
- `carsOverLimit(arrivals, capacity)`: in every slot where more cars arrive than the road can pass, add up the extra ones. For Derry that's 10 + 50 + 80 + 90 + 60 + 10 = **300 cars out of 5,990 (5%)**. Only those extra cars make the jam, which is why it's so sensitive.
- `hoursLost(queues)`: add up the line at the end of every slot, then multiply by 15 minutes. For Derry that's 1,420 car-slots × 0.25 h = **355 hours** in total, for **all drivers together**. It isn't per person, and the same waiting car is counted once for every slot it waits.
- `longestWait(queues, capacity)`: biggest line ÷ capacity × 15 minutes. On Derry the longest line is 300 cars, and 450 get through every 15 minutes, so the last car in it waits 300/450 of 15 minutes = **10 minutes**.
- `jamClearMinute(queues, arrivals, capacity)`: the exact minute the line hits 0. It finds the last slot with a line of at least one whole car. On Derry Rd that slot ends at 9:15 with 140 cars left. From 9:15 to 9:30 the road passes 450 but only 300 arrive, so the line shrinks by 150 per 15 minutes. 140 ÷ 150 × 15 = 14 minutes after 9:15, which is **9:29 AM**. A road that never jams returns `null` ("no jam"). `clearHeadline` turns two of these into *"The jam clears at 9:11 AM instead of 9:29 AM: 18 minutes sooner."*
- `applyScenario(scenario)`: the Milton scenario buttons. It sets the road dropdown **and** the three sliders, then calls `renderSim()`. A scenario is nothing more than four numbers.
- `applyPreset(button)`: the quick-fix buttons. Each button stores its slider values in `data-carpool`, `data-active` and `data-shift`. Clicking one copies those numbers into the sliders (on whatever road is picked) and calls `renderSim()`.
- `renderSim()`: reads the sliders, runs the model **twice** (today vs. with changes), and writes the numbers, the headline, the over-limit insight, the equations, the map, the chart and the lanes.
- `renderMath()`: the "under the hood" panel. It shows the real numbers for the busiest 15 minutes:
  1. **The queue equation** with numbers filled in, e.g. `140 + 540 − 450 = 230 cars`. This is the only formula that produces our results.
  2. **V/C**, volume ÷ capacity: `540 ÷ 450 = 1.20`. Over 1.0, a line forms.
  3. **The BPR formula**, `1 + 0.15 × (V/C)⁴`, the standard planning formula, shown as a cross-check only.
- `renderSimMap()`: runs the model for **every** simulator road with the current sliders and colours each one by its longest wait. `waitColour()` slides the HSL hue from 140 (green, 0 min) to 10 (red, 10+ min), so even a small slider move visibly changes the colour.
- `renderSimChart()` draws the red and green bars. `renderLanes()` reads the time slider and uses `drawLane()` to show each road as car icons, one for every 10 cars.
- `togglePlay()` moves the time slider forward every 700 ms using `setInterval`. `stopPlay()` stops it, and `showView` calls it when you leave the simulator.

### Section 9: Pledges
- `renderPledges` draws a card per pledge and adds `count × tripsPerWeek` to get the total trips taken out of the jam. `togglePledge` adds or removes this browser's pledge, and a new pledge opens its dose card.
- `tippingGoal()`: all the morning car trips on the five simulator roads × 5 weekdays × 5% = about 4,320 trips a week. `tippingExample()` runs the simulator with 5% fewer cars on Derry Rd to write the sentence under it, so that sentence always matches the model.
- `hoursSavedPerTrip(road)`: run the model twice, once normally and once with **one car fewer** in the busiest 15 minutes, and subtract. That one car would have sat in the line in every slot until the jam cleared, so removing it saves everyone behind it some time. On Derry Rd it's 1.25 hours per trip. The dose card multiplies that by the pledge's trips per week.
- `drawDoseCard()`: draws the prescription label on a `<canvas>` with `fillRect`, `arc` and `fillText`. We draw at twice the size so the downloaded PNG is sharp. `wrapText()` breaks long text into lines by measuring each word with `measureText`. `canvas.toDataURL("image/png")` turns the drawing into an image the Download link can save.

### Section 10: Fact cards
`renderFacts` builds the flip cards. Clicking one (or pressing Enter or Space when it's selected with the Tab key) toggles the `flipped` class, and CSS does the turning.

### Section 11: Tabs (`showView`)
Removes `active` from every section and tab, then adds it to the one you picked.

### Section 12: Start-up (`init`)
Runs once when the page loads: fills the dropdowns, hooks up the form, the tabs and the simulator controls, and draws every page for the first time. (The +1 mg, pledge and flip-card clicks are attached each time those items are drawn.) `resetDemo` asks "are you sure?", deletes only our four saved items, and puts the sample data back.

---

## Likely judge questions

**Why does a small change fix so much?** Near the limit, the line is made of the *extra* cars. On Derry the road can pass 450 per slot, but up to 540 want to, and only 300 of the 5,990 cars (5%) are over the limit. If 10% of the cars in the busy stretch disappear, the 540-car peak drops to 486, which is only a little over the limit, and the longest line shrinks from 300 cars to about 72. Cutting about 17% would make the peak fit entirely.

**Is the 86% number real?** It comes from **our estimated inputs**, not a measurement. On Derry, 10% of drivers walking, biking or taking the bus cuts the total jam time from 355 h to about 50 h. What's real is the *shape*: a road just past its limit makes a line that grows fast, so a small cut helps a lot. The US Federal Highway Administration says the same thing about removing as little as 5% of vehicles (Facts page). We say all this on the page.

**Why does carpooling at 10% only give 52%?** Two people in one car removes one car, not two, so 10% of drivers carpooling is only 5% fewer cars. Walking removes the whole car, so 10% is 10% fewer cars.

**Where do the road numbers come from?** They're our estimates. For Derry's capacity of 450 per 15 minutes: a commonly used figure is about 1,900 cars per hour of green light per lane. Two lanes with the light green about 47% of the time gives roughly 1,800 an hour, which is 450 per 15 minutes. (Exactly 45% green would give about 428, so we rounded to 450.) We also assumed two lanes each way. The arrivals are made up to rise past capacity at 8:00. We don't claim they're measured counts.

**The chart says 230 at 8:00. Is that the line at 8:00?** It's the line at the **end** of the 8:00 slot, so about 8:15. The "Jam clears at" time is worked out to the minute inside the slot where the line runs out (see `jamClearMinute`).

**What does "Total hours all drivers lose" mean?** It's the waiting time of every stuck driver added together, not one person's wait. 355 hours is, for example, about 1,420 car-slots of 15 minutes. One person's worst wait is the "Longest wait" box (10 minutes on Derry).

**Why does shifting use today's busy slots?** So that "the busiest times" means the same thing no matter what the other sliders are. The moved cars come out of the slot after the other sliders have taken their share, so the sliders stack.

**Why doesn't V/C drop below 1.0 when the jam mostly goes away?** V/C is only the busiest 15 minutes. The line is built from the *extra* cars in every over-the-limit slot added together. At 5% fewer cars on Derry Rd, V/C only goes from 1.20 to 1.14, but there are fewer slots over the limit (6 → 4) and each one adds fewer cars, so the total waiting halves.

**Why a drawn map instead of Google Maps or Leaflet?** It needs no internet connection or library, and we can explain every line: each road is one `<line>` between two points.

**Is the dose card's number real?** It's the simulator's estimate using our demo road numbers: one car fewer in the busiest 15 minutes, times the trips per week.

**Where is the data stored?** In the browser's `localStorage`. Each person only sees their own reports and pledges. A real version would need a shared database. The footer's "Reset demo data" link clears it.

**What happens if the saved data is damaged or storage is blocked?** `readSaved` catches the error and returns our sample data instead, so the page still loads and works. `save()` also catches errors, so posting and voting keep working, but nothing is remembered after a refresh.

**What if two tabs are open?** Each tab saves its own copy, so the last tab to save wins. That's a known limit of a site with no server.

**What's missing from the model?** Drivers who change routes, crashes, traffic-light timing, and people who start driving *because* the road clears (induced demand). It's a simplified model on purpose, so we can explain every line.

**Why `textContent` instead of `innerHTML`?** `textContent` treats everything as plain text, so someone typing `<script>` can't run code on the page.

**How does sorting work?** `sort((a, b) => b.weight - a.weight)`: when the result is positive, `b` goes first, so the heaviest is first.

**What would you build next?** A shared database so everyone sees the same reports (and judges' phones could post live), real traffic counts from Halton Region's published data, and a real street map.
