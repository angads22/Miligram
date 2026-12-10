# Code guide: what every part does

Use this to explain the project in judging round 2. The site is **3 files**: `index.html` (what's on the page), `style.css` (how it looks), `script.js` (what it does). There are no libraries, no fonts to download and no images: even the roads, the Milton map and the dose card are drawn with code (SVG and `<canvas>`, both built into every browser). There is no build step.

**One-sentence version:** the HTML is the skeleton, the CSS is the paint, and the JavaScript fills the skeleton with data, draws the roads, and reacts when you click.

---

## 1. `index.html`: the skeleton

| Part | What it does |
|---|---|
| `<head>` | The page title, the tab icon (a tiny inline picture, so no extra file), and the link to `style.css`. |
| `<header>` with 7 `.tab` buttons | The navigation. Each button has `data-view="..."`, our own label that JavaScript reads as `tab.dataset.view` to know which section to show. |
| `<section id="view-home">` | **Home** (the landing page): the dark `.stage` (headline, three big figures, the phone preview and a `<canvas>` for the background lights), a chapter with two road canvases, a chapter with the car-dashboard render, the four steps, "a map answers / Miligram answers", and a closing call to action. |
| `<section id="view-sim">` | **Simulator**: the Milton scenario buttons, a road dropdown, four quick-fix buttons, three sliders, the fold-out `<details>` "under the hood" panel, result boxes, an empty `<svg id="sim-map">` for the map, a chart box, and two road canvases for "play the morning". |
| `<section id="view-feed">` | **Reports**: the *Problem in Milton* card, the form, the search/filter bar, and an empty `<ul id="gram-list">` that JavaScript fills. |
| `<section id="view-spots">` | **Hot Spots**: an empty `<svg id="spots-map">` for the map and two empty chart boxes. |
| `<section id="view-pledge">` | **Pledge**: the tipping-point box with its progress bar, and an empty list of pledge cards. |
| `<dialog id="dose-dialog">` | The pop-up for the "morning dose" card. It holds an empty `<canvas>` that JavaScript draws on. |
| `<footer>` | The "Reset demo data" link. |
| `<section id="view-facts">` | **Facts**: an empty grid of flip cards. |
| `<section id="view-about">` | **Why?**: the idea, a table of how we differ from what exists, and our limits. |
| `<script src="script.js">` at the very bottom | Loaded last. The browser reads top to bottom, so every element already exists when the script looks for it with `getElementById`. |

**Our own HTML attributes (JavaScript reads them):**
- `data-view="sim"` on a tab: which page it opens.
- `data-goto="sim"` on any button or card: "clicking me opens that page". One loop in `init` hooks them all up.
- `data-icon="car"` on an empty `<span>`: `init` swaps it for the SVG line icon of that name.
- `data-screen="2"` on a phone dot: which phone screen it shows.
- `data-carpool`, `data-active`, `data-shift` on the quick-fix buttons: the slider values the button sets.

**Standard attributes if asked:**
- `required` and `maxlength="140"` on the text box are checked by the browser itself (the 140 limit stops typing).
- `aria-label` gives a search box, dropdown or canvas a name for screen readers, since it has no visible label.
- `aria-live="polite"` on the simulator headline makes a screen reader read it out when it changes.

**Key idea:** most pages start *empty*. The JavaScript draws the content. Only one `.view` section is visible at a time (the one with the class `active`).

---

## 2. `style.css`: the paint

| Part | What it does |
|---|---|
| `:root { --night, --paper, --gold, --green, --brick, ... }` | Colours defined once. `--brick` is the "today / jam" colour, `--green` is the "with small changes" colour, `--gold` is a small accent, `--night` is the near-black used on dark panels. Change one and every place that uses it changes. `--sans` is the font list (system fonts: nothing to download). |
| `.view { display: none }` and `.view.active { display: block }` | This is how the tabs work. JavaScript moves the `active` class and CSS does the showing and hiding. |
| `.site-header { position: sticky; top: 0 }` | The header stays at the top while you scroll. `backdrop-filter: blur()` blurs what passes behind it. |
| `.tabs::before` | The thin gold line under the active tab. Its position and width come from two CSS variables, `--pill-x` and `--pill-w`, that JavaScript sets. The `transition` makes it glide. |
| `.card`, `.btn`, `.chip` | Reusable looks for boxes, buttons and little tags. |
| `.gram.heavy` | The red left border on heavy reports. |
| `.bar-fill` | The bars in the charts. JavaScript sets each bar's `width`, and the `transition` makes it grow. |
| `.col`, `.col-bars`, `.col-bar` | The simulator's chart. JavaScript builds one `.col` per time slot. Each holds a `.col-bars` row with two `.col-bar` bars (red = today, green = with changes) and a `.col-label` with the time. `.col-bars` uses `align-items: flex-end` so the bars grow up from the bottom, and JavaScript sets each bar's `height`. The `transition` on `height` makes the bars glide when a slider moves. |
| `canvas.road` | The size of the road pictures. (What is drawn inside them comes from JavaScript.) |
| `.reveal` and `.reveal.in` | Start slightly low and invisible, then slide up and fade in. JavaScript adds `in` when the thing scrolls into view. |
| `.stage::before` and `.stage::after` | Two layers on top of the dark Home opening: a dark vignette at the edges, and fine "film grain" (a tiny inline SVG noise picture at 7% opacity). |
| `.phone { transform: rotateY(calc(var(--tilt-x) * 14deg)) ... }` | The 3D tilt. JavaScript puts the mouse position into `--tilt-x` and `--tilt-y`, and CSS turns that into a rotation. |
| `.dash { width: 820px; transform: scale(var(--dash-scale)) }` | The car dashboard is drawn at one fixed size (400px and stacked on a phone), then shrunk to fit. JavaScript works out `--dash-scale`. |
| `.flip`, `.flip-inner`, `.face` | The flip cards (below). |
| `.map`, `.map-road`, `.map-pin`, `.sim-shape` | The SVG maps. In SVG, `stroke` is the colour of a line and `fill` is the inside of a shape. |
| `.vc-track`, `.vc-limit` | The V/C bars in the "under the hood" panel. The dashed `.vc-limit` line sits at 66.67% because the bar runs from 0 to 1.5, and 1.0 ÷ 1.5 = 0.667. |
| `.dose-dialog::backdrop` | The dark see-through layer behind the dose-card pop-up. |
| `.gram-body { min-width: 0 }` and `.gram-body p { overflow-wrap: anywhere }` | `min-width: 0` lets the text column shrink inside the flex row. `overflow-wrap: anywhere` lets a very long word wrap instead of stretching the page sideways. |
| `.guide-grid { grid-template-columns: repeat(auto-fill, minmax(220px, 1fr)) }` | "Fit as many columns as you can, each at least 220 px wide, and share the leftover space equally." That's what makes the cards re-flow on a phone. |
| `@media (max-width: 980px)`, `720px`, `520px` | Smaller screens. At 980 the Home opening stacks into one column. At 720 the tab bar takes the full width and "a map / Miligram answers" stack. At 520 everything becomes one column, each pledge card puts its button under the text, and the Hot Spots label and number columns get narrower. |
| `@media (prefers-reduced-motion: reduce)` | If the person asked their device for less motion, this switches off every CSS animation and transition. |

**How a flip card works:** a `.flip` box holds a `.flip-inner`, which holds two `.face` boxes stacked on top of each other (`position: absolute; inset: 0` stretches each to all four edges). The back face is pre-rotated 180°. `backface-visibility: hidden` hides whichever face is turned away. Clicking adds the class `flipped`, and CSS rotates `.flip-inner` 180° with a `transition`.

---

## 3. `script.js`: the brain (15 numbered sections)

### Section 1: Constant data
Lists that never change while the site runs.
- `ICONS`: the line icons, as SVG path text. `CATEGORIES`, `ROADS`: fill the dropdowns.
- `SEED_GRAMS`: the sample reports (demo content we wrote).
- `SIM_ROADS`: each simulator road has a `capacity` (cars it can pass in 15 minutes) and `arrivals` (cars arriving in each 15-minute slot from 6:00 to 9:45). **These are our estimates.**
- `SIM_MAP_IDS`, `SIM_BADGES`: where each simulator road sits on the map.
- `SCENARIOS`: the one-click Milton scenarios. Each one is just a road and three slider values.
- `PLEDGES`, `SEED_PLEDGE_COUNTS`, `TIPPING_SHARE` (5%): the pledge cards, demo counts and the tipping point.
- `MAP_ROADS`, `MAP_PINS`: the map. Each road is a straight line from one `[x, y]` point to another on a 600 × 380 grid (y goes *down* the page). It's a simple drawing, not to scale.
- `FACTS`: the flip-card text. 13 of the 15 cards name a source. The other two (*Carpool math* and *How our simulator works*) explain our own math and model.
- Settings like `SLOT_MINUTES = 15`, `SHIFT_SLOTS = 2` (a 30-minute shift is 2 slots), `CARS_PER_ICON = 10` (one car in a picture stands for 10 real cars) and `PLAY_SPEED`.

### Section 2: State
The data the app is using *right now*:
- the reports, votes and pledges: `grams`, `myVotes`, `pledgeCounts`, `myPledges`;
- for the simulator: `queuesBefore`, `queuesAfter` (cars waiting in each slot) and `playTimer` (the id of the animation timer);
- `activeView` (which page is showing), and `bumpId` / `freshId` (the report that should pop or slide in once).

Everything on screen is drawn from these variables plus the slider values.

### Section 3: Saving and loading
- `save()` turns the four saved variables into text with `JSON.stringify` and stores them in `localStorage` (the browser's small built-in storage).
- `readSaved(key, fallback)` reads one item back with `JSON.parse`. If the item is missing, damaged, or the browser blocks storage, it returns the fallback it was given.
- `loadGrams()` uses the saved reports **only if every one has all the fields we need** (`isValidGram` checks that), otherwise it uses our sample data. `loadPledgeCounts()` does the same for pledge counts. `loadList()` (what you voted on and pledged) falls back to an empty list.
- This is why posts survive a refresh. It is also why they only exist **in your own browser**.
- If storage is blocked or full, the site still works for that visit; it just can't remember afterwards.

### Section 4: Helpers
Small tools used everywhere.
- `el(tag, className, text)` builds one HTML element. It sets the text with `textContent`, **not** `innerHTML`, so anything a user types is shown as plain text and can't inject code.
- `icon(name)` builds one SVG icon from `ICONS`. `setText(id, text)`, `addUp(list)`, `biggest(list)`, `timeAgo(timestamp)`, `fillSelect(...)`.
- `svgEl(tag, attrs, parent)` builds one SVG shape for the maps. SVG needs `createElementNS` with the SVG "namespace", or the browser won't draw it.
- `clockTime(516)` turns minutes since midnight into `"8:36"`. `withCommas(4320)` gives `"4,320"`.

### Section 5: Reports feed (`renderFeed`)
Three steps: **filter** (search box + category), **sort** (heaviest or newest), **draw** (one `<li>` per report via `makeGramItem`). Whenever data changes, we clear the list and redraw it from the variables. A report you just posted gets the class `fresh` (it slides in), and one you just voted on gets `bump` on its number (it pops). Both are reset right after the draw, so they only happen once.

**Why rebuild the whole list instead of editing one item?** So the screen can never disagree with the data. Every data change (posting, voting, pledging) changes the variables, calls `save()`, then calls a render function. Search, filter and sort just redraw from the same variables. With about ten items nobody can tell it's slower.

### Section 6: Report actions
- `toggleVote(id)`: +1 mg, or take it back. `myVotes` remembers what this browser voted on, so you can't vote twice. (There's no server, so someone could clear their browser data and vote again. That's a limit of a demo.)
- `handleSubmit`: `event.preventDefault()` stops the browser from reloading the page. An empty or spaces-only post shows a message. Otherwise it builds a new gram that starts at 1 mg (your own), saves it, switches to *Newest first*, clears the search and filter so the post is visible, redraws, and scrolls the new report into view (on a phone the list is below the form).

### Section 7: Hot Spots (`weightBy`, `renderChart`)
- `weightBy("road")` adds up the weight of every report per road and returns a sorted list.
- `renderChart` draws one bar per row. The longest bar is 100% wide, and every other bar is `value / max * 100` percent. It also stores each width in `data-width`, so `growBars` (section 11) can replay the growing.
- `drawBaseMap(svg)` draws the plain map: a `<line>` per road, the road names, the 401 interchanges and the GO station. Both maps start from it.
- `renderSpotsMap()` adds a pin per road. The radius is `7 + √weight × 2.2`. We use the **square root** so the pin's *area* grows with the weight: a road with 4× the weight gets a pin 2× as wide, not 4× (which would cover the map). Clicking a pin puts the road name in the Reports search box and switches page.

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

In the 8:00 slot, 540 cars arrive and the road passes 450, so the line grows from 140 to 230. It keeps growing until it peaks at 300 in the 8:30 slot, and the jam outlasts the peak: the arrivals drop after 8:00 but the line only clears during the 9:15 slot.

**Other functions:**
- `applyChanges(road, carpool, active, shift)` makes a new `arrivals` list for "with small changes". It works in this order:
  1. *Walk/bike/bus %*: those drivers' cars leave the road.
  2. *Carpool %*: of the cars that are left, that share of drivers pair up, so those cars are **halved**. A carpool slider of 10% removes only **5%** of the cars.
  3. *Shift %*: in every slot that is over capacity **today** (except the first two and last two slots of the morning, so there is always a slot to move to), that share of the cars moves 30 minutes earlier and later, half each way. Some of them land in other busy slots, which is why shifting helps less than removing cars. The total number of cars doesn't change.
- `tippingPoint(road)`: the number the idea promises. It tries 0%, 1%, 2%... of drivers walking, biking or taking the bus, runs the same `applyChanges` and `simulate` each time, and stops at the first percentage where `jamEnd` says "no jam". On Derry that is **17%** (about 1 in 6), on Thompson 19%, on the school drop-off zone 37%. `renderSim` shows it under the headline and `computeHome` shows it on Home. Nothing new in the model: it just asks the existing functions the question over and over.
- `carsOverLimit(arrivals, capacity)`: in every slot where more cars arrive than the road can pass, add up the extra ones. For Derry that's 10 + 50 + 80 + 90 + 60 + 10 = **300 cars out of 5,990 (5%)**. Only those extra cars make the jam, which is why it's so sensitive.
- `hoursLost(queues)`: add up the line at the end of every slot, then multiply by 15 minutes. For Derry that's 1,420 car-slots × 0.25 h = **355 hours** in total, for **all drivers together**. It isn't per person, and the same waiting car is counted once for every slot it waits.
- `longestWait(queues, capacity)`: biggest line ÷ capacity × 15 minutes. On Derry the longest line is 300 cars, and 450 get through every 15 minutes, so the last car in it waits 300/450 of 15 minutes = **10 minutes**.
- `jamClearMinute(queues, arrivals, capacity)`: the exact minute the line hits 0. It finds the last slot with a line of at least one whole car. On Derry Rd that slot ends at 9:15 with 140 cars left. From 9:15 to 9:30 the road passes 450 but only 300 arrive, so the line shrinks by 150 per 15 minutes. 140 ÷ 150 × 15 = 14 minutes after 9:15, which is **9:29 AM**. A road that never jams returns `null` ("no jam"). `clearHeadline` turns two of these into *"The jam clears at 9:11 AM instead of 9:29 AM: 18 minutes sooner."*
- `applyScenario(scenario)`: the Milton scenario buttons. It sets the road dropdown **and** the three sliders, then calls `renderSim()`. A scenario is nothing more than four numbers.
- `applyPreset(button)`: the quick-fix buttons. Each button stores its slider values in `data-carpool`, `data-active` and `data-shift`. Clicking one copies those numbers into the sliders (on whatever road is picked) and calls `renderSim()`.
- `renderSim()`: reads the sliders, runs the model **twice** (today vs. with changes), and writes the numbers, the jam-clear headline, the line under it, the over-limit insight, the equations, the map, the chart and the roads. The line under the headline only says "the jam disappears" when the *Jam clears at* box says "no jam", and it never says 100% while some waiting is left.
- `renderMath()`: the "under the hood" panel. It shows the real numbers for the busiest 15 minutes:
  1. **The queue equation** with numbers filled in, e.g. `140 + 540 − 450 = 230 cars`. This is the only formula that produces our results.
  2. **V/C**, volume ÷ capacity: `540 ÷ 450 = 1.20`. Over 1.0, a line forms.
  3. **The BPR formula**, `1 + 0.15 × (V/C)⁴`, the standard planning formula, shown as a cross-check only.
- `renderSimMap()`: runs the model for **every** simulator road with the current sliders and colours each one by its longest wait. `waitColour()` slides the HSL hue from 140 (green, 0 min) to 10 (red, 10+ min), so even a small slider move visibly changes the colour.
- `tippingPoint(road)`: the smallest share of drivers who would have to walk, bike or take the bus for the jam to disappear. It simply tries 0%, 1%, 2% … and stops at the first one where `jamClearMinute` says there is no jam. Derry Rd: **17%** (about 1 in 6). Thompson Rd 19%, the school zone 37%.
- `buildSimChart()` makes the chart's 16 pairs of bars **once**. `renderSimChart()` only sets each bar's `height`, so the CSS `transition` makes the bars glide to their new size. `riseSimChart()` sets them to zero and back, so they grow up when you open the page.
- `renderLanes()` reads the time slider, writes text like "230 cars waiting" (`waitingText`), and tells the two road pictures how many cars to draw (`carsToDraw`: one picture per 10 cars waiting, so 300 waiting cars is 30 pictures in two lanes). The drawing itself is section 12.
- `togglePlay()` moves the time slider forward every 700 ms using `setInterval`. `stopPlay()` stops it, and `showView` calls it when you leave the simulator.

### Section 9: Pledges
- `renderPledges` draws a card per pledge and adds `count × tripsPerWeek` to get the total trips taken out of the jam. `togglePledge` adds or removes this browser's pledge, and a new pledge opens its dose card.
- `tippingGoal()`: all the morning car trips on the five simulator roads × 5 weekdays × 5% = about 4,320 trips a week. `tippingExample()` runs the simulator with 5% fewer cars on Derry Rd to write the sentence under it, so that sentence always matches the model.
- `hoursSavedPerTrip(road)`: run the model twice, once normally and once with **one car fewer** in the busiest 15 minutes, and subtract. That one car would have sat in the line in every slot until the jam cleared, so removing it saves everyone behind it some time. On Derry Rd it's 1.25 hours per trip. The dose card multiplies that by the pledge's trips per week.
- `drawDoseCard()`: draws the prescription label on a `<canvas>` with `fillRect`, `arc` and `fillText`. We draw at twice the size so the downloaded PNG is sharp. `wrapText()` breaks long text into lines by measuring each word with `measureText`. `canvas.toDataURL("image/png")` turns the drawing into an image the Download link can save.

### Section 10: Fact cards
`renderFacts` builds the flip cards. The title is repeated at the top of the back so the back makes sense on its own. Clicking one (or pressing Enter or Space when it's selected with the Tab key) toggles the `flipped` class, and CSS does the turning.

### Section 11: Animation helpers
Small tools for movement. Every one of them checks `reducedMotion` first: if the person asked their device for less motion, the animation is skipped and the final value is shown at once.
- `countTo(node, target)` rolls a number up (or down) to a new value. It uses **`requestAnimationFrame`**: we hand the browser a function and it calls it just before every screen refresh, about 60 times a second. Each call works out how far along we are (`t`, from 0 to 1), bends it with `1 - (1 - t)^3` so the number starts fast and slows down at the end, and writes the number. A newer count on the same element cancels an older one.
- `replay(node, className)` plays a CSS animation again: remove the class, read `offsetWidth` (that forces the browser to apply the change now), add the class back.
- `growBars(box)` sets every bar to 0 width, then back to its `data-width`, so the CSS `transition` grows it.
- `setupReveal()` uses an **`IntersectionObserver`**, a built-in that tells us when an element scrolls into view. We add the class `in`, and CSS slides it up. We add the `reveal` class from JavaScript, so if the script ever failed the page would still be fully visible.
- `setupTilt()` listens to `pointermove` on the Home opening and writes the mouse position (from -0.5 to +0.5) into `--tilt-x` and `--tilt-y`. CSS turns that into the phone's rotation and a small drift of the night road behind it.
- `movePill()` puts the active tab's `offsetLeft` and `offsetWidth` into `--pill-x` and `--pill-w`, which moves the gold underline.

### Section 12: Animated roads (`<canvas>`)
**The rule: the model decides, the picture draws.** `simulate` says how many cars are waiting. The road picture never invents traffic of its own. It only shows that number as cars driving in and joining the line, or the front car driving away when the line gets shorter.
- A `<canvas>` is a blank rectangle that JavaScript paints on. `createRoad(canvasId, view, colors)` makes one small object per road with its list of cars, how many *should* be waiting, and which page it is on.
- `setRoadWaiting(road, cars, maxCars)` is how the model talks to a road: "this many cars should be waiting".
- `updateRoad(road, dt)` moves the cars by one small step (`dt` is the seconds since the last picture). Every 0.07 seconds, each of the two lanes may let one car arrive or one car leave. Every waiting car drives towards its place in line at 380 pixels a second and **never past it**, so cars can't overlap. If nobody is waiting, a few cars drive straight through so the road looks alive.
- `drawRoad(road)` paints the asphalt, the edge lines, the yellow centre dashes (they slide when traffic flows and almost stop in a jam), the stop line (**red** while a line is waiting, **green** when traffic flows) and every car (`drawCar` draws one car from above: body, windows, headlights in front, brake lights behind that glow when the car has stopped).
- `layoutRoad(road)` matches the canvas to its box on the page, makes it sharp on high-resolution screens (`devicePixelRatio`), and shrinks the cars if the longest line wouldn't fit. It returns false when the page is hidden.
- `animateRoads(now)` is the loop. It calls itself with `requestAnimationFrame`, and only moves the roads that belong to the page you are looking at (`road.view === activeView`). It asks for the next picture first, so one error can't stop the animation, and it skips the Home night road when `onScreen` says nobody can see it.
- `showRoadNow(road)` is for reduced motion: no driving, just the final picture.
- **The Home night road** (the moving picture behind the Home title). It is a road at night, as if a camera were gliding forward just above the centre line in the rain: headlights come toward you on the left, and on the right you glide past a stop-and-go jam of red brake lights, with the Niagara Escarpment on the horizon. It is a picture to set the scene, **not** the model and not live traffic. How it works: `project(lane, distance)` is the whole trick of perspective, in one line: `scale = 1 / distance`, so a car twice as far away is drawn half as big and half as far below the horizon. `paintBackdrop()` paints everything that never changes (sky, stars, ridge, road surface and solid lines) **once** onto a spare canvas. Each frame `drawNightRoad(dt)` copies that, adds `GLIDE * dt` to `night.travel` (how far the camera has gone), and then `drawRoadside` slides the lane dashes and street lamps toward you (`night.travel % DASH_GAP` makes the pattern repeat smoothly), every car is moved, sorted far to near (so near cars are drawn on top) and drawn by `drawNightCar`, and `drawRain` adds the rain as one path with one stroke. The brake lights ripple back through the queue with a `Math.sin` wave. `makeGlow()` paints one soft glow per colour and every lamp reuses it, and `globalCompositeOperation = "lighter"` makes overlapping lights add up. It is drawn at normal, not high, resolution because a page-sized canvas is slow on phones. In `style.css`, `night-in` fades the road up when the page opens and `sheen` sweeps a shine across the word "milligram."; both are switched off for people who ask for reduced motion.

### Section 13: Home page (landing page and the previews)
- `computeHome()` also calls `tippingPoint` and writes it into the "Miligram answers" card (`home-tipping`).
- `computeHome()` runs the model for Derry Rd twice: today, and with 10% of drivers walking, biking or taking the bus. That gives the four big numbers (5%, 86%, 355 h, 50 h). They come from the **same functions as the Simulator**, so the Home page can never disagree with it.
- `playHomeStats()` counts those numbers up from zero (`countTo`).
- `setHomeSlot(slot)` shows one moment of the morning on the three Home roads and on the dashboard. `startHome()` calls it every 900 ms, stepping through the 16 time slots and then pausing for three steps before looping. `stopHome()` stops it.
- `renderPhone()` builds the phone's three screens from the **real data on the site**: the three heaviest reports, the roads with the most weight (`weightBy`), and the Derry Rd result. All text goes in with `textContent`, so a report can't inject HTML into the preview. `setPhoneScreen(i)` shows one screen. `startPhone()` rotates them every 4.2 seconds and `stopPhone()` stops it. The rotation also pauses while the mouse is over the phone.
- `updateCarPlay(slot)` fills in the dashboard. **Delay = cars waiting ÷ capacity × 15 minutes** (the same formula as *Longest wait*). It compares that with the delay two slots later, which is 30 minutes (`SHIFT_SLOTS`), and suggests "Leave 30 minutes later, saves about N min", or "Share a ride or take the bus", or "Good time to drive".
- `fitCarPlay()` shrinks the dashboard to fit the screen by setting `--dash-scale`. The dashboard is drawn 820 pixels wide, or a narrower, stacked 400 pixels on a phone (a `max-width: 700px` rule in `style.css`), so its text stays readable. The function divides the space available by the width the dashboard was drawn at, and sets the box height to match.

### Section 14: Tabs (`showView`)
`showView(name)` removes `active` from every page and tab, adds it to the one you picked, and moves the gold underline. Then it **stops what shouldn't run on other pages** (`stopPlay`, `stopHome`, `stopPhone`) and **starts what belongs to this one** (Home: the timers and the count-up; Simulator: the chart rises; Hot Spots and Pledge: the bars grow). It also writes the page into the address (`#sim`) with `history.pushState`, so each page gets its own history entry and the browser Back button moves between pages. `init` listens for `hashchange` (Back, Forward, or a typed address) and calls `showView` again. A link can open straight on a page. A `visibilitychange` listener in `init` pauses the Home, phone and play timers while the browser tab is hidden. `VIEWS` is the list of valid page names; anything else is corrected to Home (with `replaceState`, so Back is never stuck).

### Section 15: Start-up (`init`)
Runs once when the page loads: swaps the `data-icon` spans for icons, fills the dropdowns, hooks up the form, the tabs, the `data-goto` buttons and the simulator controls, creates the road objects and the chart, runs `computeHome`, draws every page for the first time, starts the reveal and tilt helpers, and starts the road animation loop. (The +1 mg, pledge and flip-card clicks are attached each time those items are drawn.) `resetDemo` asks "are you sure?", deletes only our four saved items, and puts the sample data back.

---

## Likely judge questions

**Why does a small change fix so much?** Near the limit, the line is made of the *extra* cars. On Derry the road can pass 450 per slot, but up to 540 want to, and only 300 of the 5,990 cars (5%) are over the limit. If 10% of the cars disappear (walking, biking or the bus), the 540-car peak drops to 486, which is only a little over the limit, and the longest line shrinks from 300 cars to 72. Cutting about 17% (1 − 450 ÷ 540) would make the peak fit entirely.

**Is the 86% number real?** It comes from **our estimated inputs**, not a measurement. We tested how much it depends on them: if Derry's capacity is anywhere from 400 to 500 cars per 15 minutes, 1 in 10 walking, biking or taking the bus still cuts the jam time by 65% to 100% (65% at 400, 74% at 425, 86% at 450, 98% at 475, 100% at 500), and with 5% more cars arriving it is still 75%. The exact percentage moves; the conclusion does not. On Derry, 10% of drivers walking, biking or taking the bus cuts the total jam time from 355 h to about 50 h. What's real is the *shape*: a road just past its limit makes a line that grows fast, so a small cut helps a lot. The US Federal Highway Administration says the same thing about removing as little as 5% of vehicles (Facts page). We say all this on the page.

**Why does carpooling at 10% only give 52%?** Two people in one car removes one car, not two, so 10% of drivers carpooling is only 5% fewer cars. Walking removes the whole car, so 10% is 10% fewer cars.

**Where do the road numbers come from?** They're our estimates. For Derry's capacity of 450 per 15 minutes: a commonly used figure is about 1,900 cars per hour of green light per lane. Two lanes with the light green about 47% of the time gives roughly 1,800 an hour (1,786), which is 446.5 per 15 minutes, and we rounded that to 450. With the light green only 45% of the time it would be about 428, so the capacity is very sensitive to the light timing. That's one more reason these are estimates. The arrivals are made up too: on Derry they climb past the 450 limit in the 7:15 slot, peak at 540 in the 8:00 slot, and are back under the limit from the 8:45 slot. We don't claim they're measured counts.

**Is the road animation real traffic?** No. It draws the model's number. If the model says 300 cars are waiting, the picture shows 30 cars (one picture stands for 10 cars) in two lanes. The cars driving in and out are only there to show *how* the line grows and shrinks.

**Why `requestAnimationFrame` and not `setInterval`?** `requestAnimationFrame` runs in step with the screen's refresh, so motion is smooth, and the browser pauses it when the tab is hidden. We use `setInterval` only for slow, step-by-step things: the 700 ms "play the morning" steps, the 900 ms Home steps and the 4.2 s phone rotation.

**What does the car dashboard show, and is it real CarPlay?** It's a **concept render**, built with HTML and CSS: a dark box with the Derry Rd road picture, the delay, and a suggestion, using the same model as the Simulator. It isn't a real CarPlay app. A real one has to be a native iPhone app built with Apple's tools, so a website can't appear there. The page says "concept render".

**Why is the dashboard drawn at a fixed width and then scaled?** So we design it once. `--dash-scale` shrinks the whole picture on small screens, and the text, road and boxes shrink together instead of each needing their own layout. On a phone a shrunk 820-pixel picture would be unreadable, so below 700 pixels CSS rebuilds it narrower (400 pixels) and stacked, and it only shrinks a little.

**What does "reduced motion" do?** If the person set "reduce motion" on their phone or computer, `prefers-reduced-motion` is true. CSS switches off animations and transitions, and our JavaScript skips the count-ups, the rotation and the driving cars, and shows the final picture at once.

**Why do the animations stop when I leave a page?** Every timer is started when you open a page and stopped in `showView` when you leave it, so nothing keeps running in the background.

**The chart says 230 at 8:00. Is that the line at 8:00?** The road animation says 230 cars waiting when the clock reads 8:00, and the 8:00 bar in the chart is the same number. It's the line at the **end** of the 8:00 slot, so about 8:15. The "Jam clears at" time is worked out to the minute inside the slot where the line runs out: 140 cars are still waiting at 9:15, and the line is empty at 9:29 AM (see `jamClearMinute`).

**What does "Total hours all drivers lose" mean?** It's the waiting time of every stuck driver added together, not one person's wait. 355 hours is exactly 1,420 car-slots of 15 minutes (1,420 × 0.25). One person's worst wait is the "Longest wait" box (10 minutes on Derry).

**Why does shifting use today's busy slots?** So that "the busiest times" means the same thing no matter what the other sliders are. The moved cars come out of the slot after the other sliders have taken their share, so the sliders stack.

**What happens if the saved data is damaged or storage is blocked?** If the saved text is unreadable or storage is blocked, `readSaved` returns the fallback it was given, and `loadGrams` and `loadPledgeCounts` then use our sample data (`loadList` uses an empty list), so the page still loads and works. If the saved text is readable but its reports are missing fields, `isValidGram` rejects them and we use the sample data too. `save()` also catches errors, so posting and voting keep working, but nothing is remembered after a refresh. It shows one alert (the first time only, `saveWarned`) so the user knows their post will be lost.

**What if two tabs are open?** Each tab saves its own copy, so the last tab to save wins. That's a known limit of a site with no server.

**What's missing from the model?** Drivers who change routes, crashes, traffic-light timing, and people who start driving *because* the road clears (induced demand). It's a simplified model on purpose, so we can explain every line.

**Why `textContent` instead of `innerHTML`?** `textContent` treats everything as plain text, so someone typing `<script>` can't run code on the page. We use it for reports on the feed and in the phone preview.

**How does sorting work?** `sort((a, b) => b.weight - a.weight)`: when the result is positive, `b` goes first, so the heaviest is first.

**5% of cars make the jam, but 17% have to change. What does "small" mean?** The 5% is how many cars arrive over the limit (300 of 5,990). To remove them, the drivers who switch are spread across the whole morning, not only the peak, so more than 5% have to change: 17% on Derry (about 1 in 6), 19% on Thompson, 37% at the school zone. "Small" means far fewer than everyone and far less than building lanes. The school zone is our hard case: 1 in 10 still cuts its jam time by 45% (83 h to 45 h) but does not remove it.

**Who is this for, and what changes in the real world?** Today nothing changes in the real world: reports and pledges stay in each person's browser, and the numbers are estimates. It is a working prototype. It is built for people who can act on it: the Town of Milton, Halton Region, schools and employers could use the Hot Spots list and the tipping point to decide where to ask for a small change. **We have not partnered with any of them.**

**Will it use a traffic API and GPS?** That is the plan, and it is not built. The site is plain HTML, CSS and JavaScript with no server. A public traffic data API would replace our estimated road numbers with measured ones. For jams to be found automatically, like Google Maps does, the app would use phone location (the browser's Geolocation feature, only with permission) and combine many phones on a server, so nobody has to log a jam by hand. Location would be opt-in, anonymous and combined, never tracking one person. We say "planned" on the page for each of these.

**How can +1 mg add up across neighbours if it is all in localStorage?** Today it does not: each browser keeps its own copy, so a second visitor sees only the sample reports. We built the one-browser version to show how the weights, Hot Spots and the phone preview would work. Sharing needs a server, which is part of the plan above. `myVotes` stops you voting twice in one browser, but clearing browser data resets it.

**Why doesn't V/C drop below 1.0 when the jam mostly goes away?** V/C is only the busiest 15 minutes. The line is built from the *extra* cars in every over-the-limit slot added together. At 5% fewer cars on Derry Rd, V/C only goes from 1.20 to 1.14, but there are fewer slots over the limit (6 → 4) and each one adds fewer cars, so the total waiting halves.

**Why a drawn map instead of Google Maps or Leaflet?** It needs no internet connection or library, and we can explain every line: each road is one `<line>` between two points.

**Is the dose card's number real?** It's the simulator's estimate using our demo road numbers: one car fewer in the busiest 15 minutes, times the trips per week.

**What would you build next?** A traffic data API with real counts (for example from Halton Region) for the starting numbers, phone location (with permission) so jams are found automatically, a shared database so everyone sees the same reports (and judges' phones could post live), a real street map, and a ranked list for the Town.

## The walkthrough (section 16 of `script.js`)

The small **▶ Walkthrough** button in the bottom corner opens a bar along the bottom of the screen that walks through the app in the same six steps, with the same times, as our pitch: the phone preview, Reports, Hot Spots, the Simulator, Pledge, and Built for the Town.

- `WALK_STEPS` is the whole tour as data: for each step, when it starts (`at`), how long it gets (`seconds`), which page to open (`view`), and which thing to point at (`spot`, a CSS selector; `querySelector` finds the first match). The bar shows times only: what to say stays on the presenter's own notes.
- `openWalk()` shows the bar and `closeWalk()` hides it again. `goToStep(index)` is what **Back**, **Next** and the arrow keys call: it sets the step **and** jumps the clock to that step's start time.
- `showStep()` does the walking: it calls the same `showView()` the tabs use, presses the real quick-fix button with `.click()` (so the simulator runs exactly as it does for a visitor), puts the gold ring (`.walk-spot`) around the spot and scrolls it to the middle of the screen with `scrollIntoView`.
- The clock: `startWalk()` starts a `setInterval` that calls `tickWalk()` four times a second. `tickWalk()` works out the seconds from `performance.now()`, and when the clock reaches the next step's `at`, it moves on by itself. `drawWalkClock()` writes the time and the seconds left for this step.
- It only drives the site. Nothing in the model changes because of it.

