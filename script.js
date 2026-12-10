/* =========================================================
   Miligram — Milton traffic, fixed in small doses
   Plain JavaScript, no libraries.

   The big idea: a traffic jam is caused by the LAST FEW cars
   that push a road over its limit. So small changes by a few
   people can fix it.

   What the site does (six pages):
   1. Reports:   people post traffic problems ("grams") and add weight (+1 mg).
   2. Hot Spots: the weight is added up per road.
   3. Simulator: shows what happens when a few drivers change their trip.
   4. Pledge:    people commit to one small change.
   5. Facts:     flip cards that explain why small changes work (with sources).
   6. Why?:      the idea, how it differs from what exists, and its limits.
   Everything you post or pledge is saved in localStorage so it survives a refresh.
   ========================================================= */

// ---------- 1. Constant data ----------

// Kinds of traffic problem a gram can be about
const CATEGORIES = [
  "🚗 Rush-hour jam",
  "🏫 School drop-off",
  "🚦 Lights & turns",
  "🚧 Construction",
  "🚌 Transit gap",
  "🚲 Walk & bike gap",
];

// Milton roads people can report about
const ROADS = [
  "Derry Rd",
  "Thompson Rd",
  "Bronte St",
  "Main St",
  "James Snow Pkwy",
  "Steeles Ave",
  "Britannia Rd",
  "Louis St. Laurent Ave",
  "Ontario St (Hwy 25)",
  "Highway 401",
  "School zone",
  "Somewhere else",
];

// Sample reports so the site isn't empty on first load.
// These are DEMO posts written by us, not real reports.
const SEED_GRAMS = [
  { text: "Derry Rd is stop-and-go every morning around 8. It takes 15 minutes to go a few blocks.", category: "🚗 Rush-hour jam", road: "Derry Rd", weight: 52 },
  { text: "The drop-off line at school backs up onto the street at 8:15 and blocks the bike lane.", category: "🏫 School drop-off", road: "School zone", weight: 41 },
  { text: "The left-turn light from Thompson onto Derry only lets about four cars through.", category: "🚦 Lights & turns", road: "Thompson Rd", weight: 33 },
  { text: "Louis St. Laurent is packed with parents' cars right when school starts.", category: "🏫 School drop-off", road: "Louis St. Laurent Ave", weight: 30 },
  { text: "My bus gets to the GO station just after the train leaves, so we drive instead.", category: "🚌 Transit gap", road: "Main St", weight: 27 },
  { text: "There's no safe bike route across Derry, so I get driven 1.5 km to school.", category: "🚲 Walk & bike gap", road: "Derry Rd", weight: 24 },
  { text: "James Snow Pkwy backs up at the 401 ramp around 5 pm.", category: "🚗 Rush-hour jam", road: "James Snow Pkwy", weight: 22 },
  { text: "Construction squeezes Britannia into one lane right at rush hour.", category: "🚧 Construction", road: "Britannia Rd", weight: 19 },
  { text: "Cars turning into the plaza on Main St block the lane behind them.", category: "🚦 Lights & turns", road: "Main St", weight: 12 },
];

// Roads for the simulator.
// capacity = how many cars the road can let through in 15 minutes.
// arrivals = how many cars want to use it in each 15-minute slot, from 6:00 to 10:00.
// These are ESTIMATES we made for the demo, not real traffic counts.
const SIM_ROADS = [
  {
    name: "Derry Rd (main road)",
    note: "A busy main road on a weekday morning.",
    capacity: 450,
    arrivals: [180, 230, 290, 350, 410, 460, 500, 530, 540, 510, 460, 400, 340, 300, 260, 230],
  },
  {
    name: "Thompson Rd (school and work traffic)",
    note: "A smaller road that gets school traffic and work traffic at the same time.",
    capacity: 300,
    arrivals: [90, 120, 160, 210, 260, 300, 340, 370, 350, 300, 250, 210, 180, 160, 150, 140],
  },
  {
    name: "School drop-off zone",
    note: "The street in front of a high school. Almost everyone arrives in the same 30 minutes.",
    capacity: 120,
    arrivals: [20, 25, 30, 40, 60, 90, 120, 170, 190, 110, 60, 40, 35, 30, 30, 30],
  },
];

// Small changes people can pledge.
// tripsPerWeek = rush-hour car trips one person takes out of the jam each week.
const PLEDGES = [
  { id: "carpool", emoji: "🤝", title: "Share a ride twice a week", why: "Two people, one car. Do it twice a week and you take about 1 car trip a week off the road.", tripsPerWeek: 1 },
  { id: "active", emoji: "🚲", title: "Walk, bike or bus twice a week", why: "Two days a week, your car trip leaves the road completely.", tripsPerWeek: 2 },
  { id: "shift", emoji: "⏰", title: "Leave 30 minutes earlier or later", why: "Your 5 trips a week move out of the busiest half hour.", tripsPerWeek: 5 },
  { id: "stride", emoji: "🏫", title: "Get dropped off a block away and walk", why: "Your 5 drop-offs a week stay out of the line in front of the school.", tripsPerWeek: 5 },
];

// Sample pledge counts so the page isn't empty (DEMO numbers)
const SEED_PLEDGE_COUNTS = { carpool: 34, active: 52, shift: 21, stride: 46 };
const PLEDGE_GOAL = 1000; // trips per week we are aiming for

// Fact cards: front = topic, back = explanation, source = where the fact comes from.
// Cards with a source were checked against it. Cards without one are explanations of how traffic works.
const FACTS = [
  { emoji: "⚖️", title: "Why does one car matter?", back: "A road works fine until it's full. Once more cars arrive than can get through, the extra cars queue up, and the queue carries over into the next minutes. Economist William Vickrey described this \"bottleneck\" idea in 1969, and our simulator uses it.", source: "Vickrey, American Economic Review (1969)" },
  { emoji: "✂️", title: "Just 5% fewer cars", back: "The US Federal Highway Administration says that removing even as little as 5 percent of the vehicles from a congested road lets traffic flow much more efficiently.", source: "US Federal Highway Administration, Congestion Pricing Primer" },
  { emoji: "📐", title: "The fourth-power rule", back: "A standard planning formula says the extra delay grows with the fourth power of how full a road is. In that formula, on a road at capacity, 5 percent fewer cars means about 19 percent less extra delay.", source: "Bureau of Public Roads (BPR) formula, Highway Capacity Manual" },
  { emoji: "🏖️", title: "School holidays prove it", back: "On a 3 km stretch of Grange Road in Adelaide, the typical morning trip took 10 min 33 s in school term and 5 min 42 s in the first week of school holidays.", source: "RAA (South Australia), 2023 study" },
  { emoji: "🛣️", title: "Why not just add lanes?", back: "A 2011 study of US cities found that driving rises in proportion to new interstate highway lanes, so building more highway is unlikely to relieve congestion.", source: "Duranton & Turner, American Economic Review (2011)" },
  { emoji: "🚧", title: "Widening takes years", back: "Halton Region started widening Britannia Rd in Milton to six lanes in 2019. The first phase finished in February 2022 and the rest is still under construction. Its capital plan also lists widening Derry Rd from 4 to 6 lanes, with a target year of 2031.", source: "Halton Region, Britannia Road project page and capital plan" },
  { emoji: "👻", title: "Phantom jams", back: "In a 2008 experiment, 22 cars drove around a 230 m circular track at about 30 km/h. A stop-and-go jam appeared with no bottleneck at all and moved backward through the traffic.", source: "Sugiyama et al., New Journal of Physics (2008)" },
  { emoji: "⏰", title: "The 30-minute trick", back: "In a Dutch experiment, 340 regular drivers were offered about 3 to 7 euros a day to stay out of the morning rush hour. Their rush-hour driving fell by roughly half, mostly by leaving just before or after the peak.", source: "Spitsmijden experiment, Vrije Universiteit Amsterdam" },
  { emoji: "🏫", title: "The school run", back: "Metrolinx estimates that 20 percent of morning traffic in the Toronto region is connected to getting students to school.", source: "Metrolinx" },
  { emoji: "🚸", title: "Drop-off zones", back: "The Town of Milton says drop-off zones at select schools are meant to improve safety and reduce congestion, and the Halton District School Board suggests \"Walk a Block\" drop-offs.", source: "Town of Milton, School traffic safety page" },
  { emoji: "🚶", title: "Do kids walk to school?", back: "In 2019, 38% of Halton kids aged 3 to 17 said they walked, biked or used another active way to get to school at least once in the past week.", source: "Halton Region, Active transportation among children and youth" },
  { emoji: "🤝", title: "Carpool math", back: "Two people sharing one car removes a whole car. If 1 in 10 drivers paired up, 1 in 20 cars would disappear." },
  { emoji: "📈", title: "Milton keeps growing", back: "Milton had 132,979 people in the 2021 census, up 20.7% from 110,128 in 2016. New houses get built much faster than new roads.", source: "Statistics Canada 2021 census, as reported by Halton Region" },
  { emoji: "🚆", title: "GO train and local bus", back: "Metrolinx describes the Milton GO line as weekday rush-hour service. Milton Transit has run seven days a week since September 7, 2025, when Sunday service started.", source: "Metrolinx; Town of Milton news release" },
  { emoji: "🧮", title: "How our simulator works", back: "Every 15 minutes, cars arrive and the road lets a fixed number through. Whatever is left over waits for the next 15 minutes. Traffic engineers call this a queue model." },
];

// Names used for saving in localStorage
const GRAMS_KEY = "miligram-grams-v2";
const VOTES_KEY = "miligram-votes-v2";
const PLEDGE_COUNTS_KEY = "miligram-pledge-counts-v2";
const MY_PLEDGES_KEY = "miligram-my-pledges-v2";

const HEAVY_THRESHOLD = 25; // grams this heavy get a red border

// Simulator settings
const SLOT_MINUTES = 15;   // each time slot is 15 minutes long
const START_HOUR = 6;      // the morning starts at 6:00
const SHIFT_SLOTS = 2;     // a 30-minute shift is 2 slots of 15 minutes
const CARS_PER_EMOJI = 10; // in the animation, one 🚗 stands for 10 cars
const PLAY_SPEED = 700;    // milliseconds between steps of the animation


// ---------- 2. State (the data the app is using right now) ----------

let grams = loadGrams();                 // array of gram objects
let myVotes = loadList(VOTES_KEY);       // ids of grams this browser already weighed
let pledgeCounts = loadPledgeCounts();   // how many people made each pledge
let myPledges = loadList(MY_PLEDGES_KEY); // ids of pledges this browser made

let queuesBefore = [];  // cars waiting in each slot today (set by renderSim)
let queuesAfter = [];   // cars waiting in each slot with the small changes
let playTimer = null;   // the timer while the animation is playing


// ---------- 3. Saving & loading ----------

// Load grams from localStorage, or use the seed data the first time.
// Read one saved item. If it is missing, damaged, or the browser blocks storage,
// give back the fallback instead of crashing, so the page always loads.
function readSaved(key, fallback) {
  try {
    const text = localStorage.getItem(key);
    if (text === null) return fallback;
    return JSON.parse(text);
  } catch (error) {
    return fallback;
  }
}

function loadGrams() {
  const saved = readSaved(GRAMS_KEY, null);
  if (Array.isArray(saved)) return saved;

  // First visit: copy the seed grams, giving each an id and a fake "posted" time
  const firstGrams = [];
  for (let i = 0; i < SEED_GRAMS.length; i++) {
    const seed = SEED_GRAMS[i];
    firstGrams.push({
      id: "seed-" + i,
      text: seed.text,
      category: seed.category,
      road: seed.road,
      weight: seed.weight,
      createdAt: Date.now() - (i + 1) * 60 * 60 * 1000, // (i + 1) hours ago
    });
  }
  return firstGrams;
}

// Load pledge counts, or copy the seed counts the first time.
function loadPledgeCounts() {
  // Start from the sample counts, then use any saved number we can trust
  const counts = {};
  const saved = readSaved(PLEDGE_COUNTS_KEY, {});
  PLEDGES.forEach((p) => {
    counts[p.id] = SEED_PLEDGE_COUNTS[p.id];
    if (saved && typeof saved[p.id] === "number") counts[p.id] = saved[p.id];
  });
  return counts;
}

// Load a saved list (used for my votes and my pledges). Empty list if nothing is saved.
function loadList(key) {
  const saved = readSaved(key, []);
  if (Array.isArray(saved)) return saved;
  return [];
}

function save() {
  try {
    localStorage.setItem(GRAMS_KEY, JSON.stringify(grams));
    localStorage.setItem(VOTES_KEY, JSON.stringify(myVotes));
    localStorage.setItem(PLEDGE_COUNTS_KEY, JSON.stringify(pledgeCounts));
    localStorage.setItem(MY_PLEDGES_KEY, JSON.stringify(myPledges));
  } catch (error) {
    // Storage is blocked or full. The site still works, it just won't remember after a refresh.
  }
}


// ---------- 4. Helpers ----------

// Turn a timestamp into "5 min ago", "3 h ago", etc.
function timeAgo(timestamp) {
  const minutes = Math.floor((Date.now() - timestamp) / 60000);
  if (minutes < 1) return "just now";
  if (minutes < 60) return minutes + " min ago";
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return hours + " h ago";
  return Math.floor(hours / 24) + " d ago";
}

// Fill a <select> with options. firstOption is optional (e.g. "All kinds").
function fillSelect(select, options, firstOption) {
  select.innerHTML = "";
  if (firstOption) select.add(new Option(firstOption, ""));
  options.forEach((opt) => select.add(new Option(opt, opt)));
}

// Make an element with a class and text in one line.
// We use textContent (not innerHTML) so user posts can't inject HTML.
function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

// Put text into the element with this id
function setText(id, text) {
  document.getElementById(id).textContent = text;
}

// Add up a list of numbers
function addUp(numbers) {
  let total = 0;
  numbers.forEach((n) => { total += n; });
  return total;
}

// Find the biggest number in a list (at least 1, so we never divide by 0)
function biggest(numbers) {
  let max = 1;
  numbers.forEach((n) => { if (n > max) max = n; });
  return max;
}


// ---------- 5. Drawing the reports feed ----------

function renderFeed() {
  const list = document.getElementById("gram-list");
  const search = document.getElementById("search").value.toLowerCase();
  const category = document.getElementById("filter-category").value;
  const sortBy = document.getElementById("sort").value;

  // Step 1: filter. Keep only grams that match the search box AND the dropdown.
  const visible = grams.filter((g) => {
    const matchesSearch = g.text.toLowerCase().includes(search) || g.road.toLowerCase().includes(search);
    const matchesCategory = category === "" || g.category === category;
    return matchesSearch && matchesCategory;
  });

  // Step 2: sort. (filter made a new array, so sorting it doesn't touch the saved order.)
  if (sortBy === "weight") {
    visible.sort((a, b) => b.weight - a.weight);       // biggest weight first
  } else {
    visible.sort((a, b) => b.createdAt - a.createdAt); // newest first
  }

  // Step 3: draw. Clear the list, then add one <li> per gram.
  list.innerHTML = "";
  visible.forEach((g) => list.appendChild(makeGramItem(g)));

  // Show the "no reports" message only when nothing matched
  const emptyMsg = document.getElementById("empty-msg");
  if (visible.length === 0) {
    emptyMsg.classList.remove("hidden");
  } else {
    emptyMsg.classList.add("hidden");
  }

  // Total weight = every gram's weight added together
  setText("total-mg", addUp(grams.map((g) => g.weight)));
}

// Build the <li> for one gram
function makeGramItem(g) {
  const li = el("li", "gram");
  if (g.weight >= HEAVY_THRESHOLD) li.classList.add("heavy"); // red border for heavy grams

  // Left side: weight number + button
  const weigh = el("div", "weigh");
  const weight = el("div", "weight", g.weight);
  weight.appendChild(el("small", "", " mg"));

  const btn = el("button", "weigh-btn", "+1 mg");
  if (myVotes.includes(g.id)) {
    // This browser already voted: show it, and let them undo
    btn.classList.add("voted");
    btn.textContent = "✓ weighed";
  }
  btn.addEventListener("click", () => toggleVote(g.id));

  weigh.append(weight, btn);

  // Right side: text + tags
  const body = el("div", "gram-body");
  body.appendChild(el("p", "", g.text));
  const meta = el("div", "meta");
  meta.append(
    el("span", "chip cat", g.category),
    el("span", "chip", "📍 " + g.road),
    el("span", "", timeAgo(g.createdAt))
  );
  body.appendChild(meta);

  li.append(weigh, body);
  return li;
}


// ---------- 6. Report actions ----------

// Add or remove this browser's +1 mg on a gram
function toggleVote(id) {
  const gram = grams.find((g) => g.id === id);
  if (!gram) return;

  if (myVotes.includes(id)) {
    gram.weight -= 1;
    myVotes = myVotes.filter((v) => v !== id);
  } else {
    gram.weight += 1;
    myVotes.push(id);
  }
  save();
  renderReports();
}

// Handle the "Post gram" form
function handleSubmit(event) {
  event.preventDefault(); // stop the page from reloading

  const textBox = document.getElementById("gram-text");
  const text = textBox.value.trim();
  if (!text) {
    alert("Write a short report first."); // the box only had spaces
    textBox.value = "";
    textBox.focus();
    return;
  }

  const newGram = {
    id: "g-" + Date.now(),
    text: text,
    category: document.getElementById("gram-category").value,
    road: document.getElementById("gram-road").value,
    weight: 1, // your own post starts with your own milligram
    createdAt: Date.now(),
  };

  grams.push(newGram);
  myVotes.push(newGram.id);
  save();

  textBox.value = "";
  updateCharCount();
  document.getElementById("sort").value = "new";   // show it right away:
  document.getElementById("search").value = "";    // newest first,
  document.getElementById("filter-category").value = ""; // with no search or filter hiding it
  renderReports();
}

function updateCharCount() {
  const length = document.getElementById("gram-text").value.length;
  setText("char-count", length + "/140");
}


// ---------- 7. Hot Spots (bar charts) ----------

// Add up weight per group. key is "road" or "category".
// Returns a list like [{ label: "Derry Rd", value: 76 }, ...], heaviest first.
function weightBy(key) {
  const totals = {}; // e.g. { "Derry Rd": 76, "Main St": 39 }
  grams.forEach((g) => {
    const group = g[key];
    if (totals[group] === undefined) totals[group] = 0;
    totals[group] += g.weight;
  });

  const rows = [];
  for (const group in totals) {
    rows.push({ label: group, value: totals[group] });
  }
  rows.sort((a, b) => b.value - a.value);
  return rows;
}

// Draw one horizontal bar per row. The heaviest row gets a full-width bar.
function renderChart(containerId, rows) {
  const container = document.getElementById(containerId);
  container.innerHTML = "";

  const max = biggest(rows.map((r) => r.value));

  rows.forEach((r) => {
    const fill = el("div", "bar-fill");
    fill.style.width = (r.value / max) * 100 + "%"; // bar length = share of the biggest

    const track = el("div", "bar-track");
    track.appendChild(fill);

    const row = el("div", "bar-row");
    row.append(el("div", "bar-label", r.label), track, el("div", "bar-value", r.value + " mg"));
    container.appendChild(row);
  });
}

function renderSpots() {
  renderChart("road-chart", weightBy("road"));
  renderChart("cat-chart", weightBy("category"));
}

// Redraw everything that depends on the grams
function renderReports() {
  renderFeed();
  renderSpots();
}


// ---------- 8. Rush-hour simulator ----------

// Turn a slot number into a clock time: slot 0 is "6:00", slot 1 is "6:15", ...
function slotTime(slot) {
  const totalMinutes = START_HOUR * 60 + slot * SLOT_MINUTES;
  const hours = Math.floor(totalMinutes / 60);
  let minutes = totalMinutes % 60;
  if (minutes < 10) minutes = "0" + minutes; // so 6:5 is written as 6:05
  return hours + ":" + minutes;
}

// THE MODEL. Go through the morning one 15-minute slot at a time.
// Cars arrive, the road lets `capacity` of them through, and the rest wait.
// Returns how many cars are waiting at the end of each slot.
function simulate(arrivals, capacity) {
  let queue = 0; // cars waiting right now
  const queues = [];
  for (let i = 0; i < arrivals.length; i++) {
    queue = queue + arrivals[i] - capacity;
    if (queue < 0) queue = 0; // the line can't be shorter than zero
    queues.push(queue);
  }
  return queues;
}

// Apply the three sliders to a road and return the new arrivals list.
// carpool, active and shift are percentages (0 to 30).
function applyChanges(road, carpool, active, shift) {
  // Step 1: take cars off the road
  const fewerCars = [];
  road.arrivals.forEach((cars) => {
    const walkers = cars * (active / 100);     // these drivers walk, bike or bus instead
    cars = cars - walkers;                     // so their cars leave the road completely
    const carpoolers = cars * (carpool / 100); // these drivers share rides
    cars = cars - carpoolers / 2;              // two people per car, so half of those cars vanish
    fewerCars.push(cars);
  });

  // Step 2: in every slot that is over the limit TODAY, some drivers move their trip
  // 30 minutes away (SHIFT_SLOTS slots). Half go earlier and half go later.
  // (Some may land in another busy slot, which is why shifting helps less than removing cars.)
  // We skip the first and last 2 slots so there is always a slot to move to.
  const result = fewerCars.slice(); // slice() makes a copy we can change
  for (let i = SHIFT_SLOTS; i < fewerCars.length - SHIFT_SLOTS; i++) {
    const tooBusy = road.arrivals[i] > road.capacity;
    if (tooBusy) {
      const movers = fewerCars[i] * (shift / 100);
      result[i] -= movers;
      result[i - SHIFT_SLOTS] += movers / 2;
      result[i + SHIFT_SLOTS] += movers / 2;
    }
  }
  return result;
}

// How many cars arrive over the limit? In every slot where more cars arrive than the road
// can pass, count the extra ones. Those extra cars are what makes the whole jam.
function carsOverLimit(arrivals, capacity) {
  let extra = 0;
  arrivals.forEach((cars) => {
    if (cars > capacity) extra += cars - capacity;
  });
  return extra;
}

// Every car still waiting at the end of a slot has lost about 15 minutes.
function hoursLost(queues) {
  return addUp(queues) * SLOT_MINUTES / 60;
}

// If 300 cars are ahead of you and 450 get through every 15 minutes,
// you wait 300 / 450 of 15 minutes = 10 minutes.
function longestWait(queues, capacity) {
  let worst = 0;
  queues.forEach((q) => { if (q > worst) worst = q; });
  return worst / capacity * SLOT_MINUTES;
}

// The time when the line is finally empty, or "no jam" if there never was one
function jamEnd(queues) {
  let lastJammedSlot = -1;
  queues.forEach((q, i) => { if (q >= 1) lastJammedSlot = i; }); // less than one whole car is not a line
  if (lastJammedSlot === -1) return "no jam";
  // A slot's line is counted at the END of that slot, so the line is still there when the next
  // slot starts. It is certainly gone by the end of the slot after that: two slots later.
  return slotTime(lastJammedSlot + 2);
}

// Read the sliders, run the model twice (today vs. with changes), and show the results
function renderSim() {
  const road = SIM_ROADS[Number(document.getElementById("sim-road").value)];
  const carpool = Number(document.getElementById("slider-carpool").value);
  const active = Number(document.getElementById("slider-active").value);
  const shift = Number(document.getElementById("slider-shift").value);

  setText("sim-road-note", road.note + " It can let about " + road.capacity + " cars through every 15 minutes.");
  setText("value-carpool", carpool + "%");
  setText("value-active", active + "%");
  setText("value-shift", shift + "%");

  // Run the model: once for today, once with the small changes
  const newArrivals = applyChanges(road, carpool, active, shift);
  queuesBefore = simulate(road.arrivals, road.capacity);
  queuesAfter = simulate(newArrivals, road.capacity);

  // The three result boxes
  const hoursBefore = hoursLost(queuesBefore);
  const hoursAfter = hoursLost(queuesAfter);
  setText("hours-before", Math.round(hoursBefore) + " h");
  setText("hours-after", Math.round(hoursAfter) + " h");
  setText("wait-before", Math.round(longestWait(queuesBefore, road.capacity)) + " min");
  setText("wait-after", Math.round(longestWait(queuesAfter, road.capacity)) + " min");
  setText("end-before", jamEnd(queuesBefore));
  setText("end-after", jamEnd(queuesAfter));

  // The headline: how many cars left the road vs. how much waiting disappeared
  const carsBefore = addUp(road.arrivals);
  const carsAfter = addUp(newArrivals);
  const carsCut = Math.round((carsBefore - carsAfter) / carsBefore * 100);
  let waitCut = 0;
  if (hoursBefore > 0) waitCut = Math.round((hoursBefore - hoursAfter) / hoursBefore * 100);

  // If almost no waiting is left, say the jam disappears instead of a flashy "100%"
  let result = waitCut + "% less time stuck in traffic.";
  if (Math.round(hoursAfter) === 0 && hoursBefore > 0) result = "the jam disappears.";

  if (carpool === 0 && active === 0 && shift === 0) {
    setText("sim-headline", "Move a slider to see what a small change does.");
  } else if (carpool === 0 && active === 0) {
    // Only the "shift" slider is used: same number of cars, just spread out over the morning
    setText("sim-headline", "Same number of cars, just spread out: " + result);
  } else {
    setText("sim-headline", "Only " + carsCut + "% fewer cars, but " + result);
  }

  // The key insight: only a small share of the cars is "extra"
  const extraCars = Math.round(carsOverLimit(road.arrivals, road.capacity));
  const extraPercent = Math.round(extraCars / carsBefore * 100);
  if (extraCars === 0) {
    setText("sim-excess", "Today this road never goes over its limit, so there is no jam to fix.");
  } else {
    setText("sim-excess", "Today, " + extraCars + " of the " + Math.round(carsBefore) + " cars (" + extraPercent + "%) arrive over the road's limit. Those extra cars are the whole jam.");
  }

  renderSimChart();
  renderLanes();
}

// Draw two bars for every time slot: red = today, green = with changes.
// The tallest bar is the longest line of the morning.
function renderSimChart() {
  const chart = document.getElementById("sim-chart");
  chart.innerHTML = "";

  const max = biggest(queuesBefore.concat(queuesAfter));

  for (let i = 0; i < queuesBefore.length; i++) {
    const barBefore = el("div", "col-bar before");
    barBefore.style.height = (queuesBefore[i] / max) * 100 + "%";
    const barAfter = el("div", "col-bar after");
    barAfter.style.height = (queuesAfter[i] / max) * 100 + "%";

    const bars = el("div", "col-bars");
    bars.append(barBefore, barAfter);

    // Only label every 4th slot (6:00, 7:00, ...) so the labels don't overlap
    let label = "";
    if (i % 4 === 0) label = slotTime(i);

    const col = el("div", "col");
    col.append(bars, el("div", "col-label", label));
    chart.appendChild(col);
  }
}

// Show the two "roads" at the time picked on the time slider
function renderLanes() {
  const slot = Number(document.getElementById("time-slider").value);
  setText("clock", slotTime(slot));
  drawLane("lane-before", queuesBefore[slot]);
  drawLane("lane-after", queuesAfter[slot]);
}

// Draw one road as a row of car emojis
function drawLane(id, carsWaiting) {
  const cars = Math.floor(carsWaiting); // whole cars only, so the number and the emojis agree
  if (cars === 0) {
    setText(id, "✅ Traffic is flowing");
    return;
  }

  let emojis = "";
  for (let i = 0; i < Math.ceil(cars / CARS_PER_EMOJI); i++) {
    emojis = emojis + "🚗"; // one 🚗 for every 10 cars
  }
  setText(id, emojis + " " + cars + " cars waiting");
}

// Play button: start at 6:00 and move the time slider forward one slot at a time
function togglePlay() {
  if (playTimer !== null) {
    stopPlay(); // already playing, so this click means stop
    return;
  }

  const slider = document.getElementById("time-slider");
  slider.value = 0;
  renderLanes();
  setText("play-btn", "⏹ Stop");

  playTimer = setInterval(() => {
    const slot = Number(slider.value); // slider values are text, so turn it into a number
    if (slot >= Number(slider.max)) {
      stopPlay(); // reached the last slot
      return;
    }
    slider.value = slot + 1;
    renderLanes();
  }, PLAY_SPEED);
}

function stopPlay() {
  clearInterval(playTimer);
  playTimer = null;
  setText("play-btn", "▶ Play the morning");
}

// Quick-fix buttons: each button carries its slider values in data-carpool, data-active and data-shift.
// Clicking one sets the three sliders to those numbers and re-runs the model.
function applyPreset(button) {
  document.getElementById("slider-carpool").value = button.dataset.carpool;
  document.getElementById("slider-active").value = button.dataset.active;
  document.getElementById("slider-shift").value = button.dataset.shift;
  renderSim();
}

function resetSliders() {
  document.getElementById("slider-carpool").value = 0;
  document.getElementById("slider-active").value = 0;
  document.getElementById("slider-shift").value = 0;
  renderSim();
}


// ---------- 9. Pledges ----------

function renderPledges() {
  const list = document.getElementById("pledge-list");
  list.innerHTML = "";

  let tripsSaved = 0; // trips taken out of the jam each week, by everyone

  PLEDGES.forEach((p) => {
    const count = pledgeCounts[p.id];
    tripsSaved += count * p.tripsPerWeek;

    const card = el("div", "card pledge");

    const info = el("div", "pledge-info");
    info.append(
      el("h3", "", p.emoji + " " + p.title),
      el("p", "", p.why),
      el("p", "muted", count + " people pledged · " + count * p.tripsPerWeek + " trips a week")
    );

    const btn = el("button", "btn", "I pledge");
    if (myPledges.includes(p.id)) {
      btn.textContent = "✓ Pledged";
      btn.classList.add("done");
    }
    btn.addEventListener("click", () => togglePledge(p.id));

    card.append(info, btn);
    list.appendChild(card);
  });

  // Progress bar towards the goal (never wider than 100%)
  let percent = tripsSaved / PLEDGE_GOAL * 100;
  if (percent > 100) percent = 100;
  document.getElementById("goal-fill").style.width = percent + "%";
  setText("trips-saved", tripsSaved);
  setText("goal-number", PLEDGE_GOAL);
}

// Make a pledge, or take it back
function togglePledge(id) {
  if (myPledges.includes(id)) {
    pledgeCounts[id] -= 1;
    myPledges = myPledges.filter((p) => p !== id);
  } else {
    pledgeCounts[id] += 1;
    myPledges.push(id);
  }
  save();
  renderPledges();
}


// ---------- 10. Fact cards ----------

function renderFacts() {
  const grid = document.getElementById("facts-grid");
  grid.innerHTML = "";
  FACTS.forEach((card) => {
    const front = el("div", "face front");
    front.append(el("div", "emoji", card.emoji), el("h4", "", card.title));

    const back = el("div", "face back", card.back);
    if (card.source) back.appendChild(el("small", "source", "Source: " + card.source));

    const inner = el("div", "flip-inner");
    inner.append(front, back);

    const flip = el("div", "flip");
    flip.appendChild(inner);
    flip.tabIndex = 0;                 // lets the Tab key reach the card
    flip.setAttribute("role", "button"); // tells screen readers it can be pressed
    flip.addEventListener("click", () => flip.classList.toggle("flipped"));
    flip.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault(); // stop the space bar from scrolling the page
        flip.classList.toggle("flipped");
      }
    });
    grid.appendChild(flip);
  });
}


// ---------- 11. Tabs ----------

function showView(name) {
  document.querySelectorAll(".view").forEach((v) => v.classList.remove("active"));
  document.querySelectorAll(".tab").forEach((t) => t.classList.remove("active"));
  document.getElementById("view-" + name).classList.add("active");
  document.querySelectorAll(".tab").forEach((t) => {
    if (t.dataset.view === name) t.classList.add("active");
  });
  if (name !== "sim") stopPlay(); // don't leave the animation running on another page
  window.scrollTo(0, 0);
}


// ---------- 12. Start the app ----------

// Wipe saved data and go back to the sample data
function resetDemo() {
  if (!confirm("Erase all reports, votes and pledges and go back to the demo data?")) return;
  try {
    localStorage.removeItem(GRAMS_KEY);
    localStorage.removeItem(VOTES_KEY);
    localStorage.removeItem(PLEDGE_COUNTS_KEY);
    localStorage.removeItem(MY_PLEDGES_KEY);
  } catch (error) {
    // Storage is blocked: nothing was saved, so nothing needs wiping.
  }
  grams = loadGrams();
  myVotes = [];
  pledgeCounts = loadPledgeCounts();
  myPledges = [];
  renderReports();
  renderPledges();
  showView("feed");
}

function init() {
  // Fill dropdowns
  fillSelect(document.getElementById("gram-category"), CATEGORIES);
  fillSelect(document.getElementById("gram-road"), ROADS);
  fillSelect(document.getElementById("filter-category"), CATEGORIES, "All kinds");
  SIM_ROADS.forEach((road, i) => {
    document.getElementById("sim-road").add(new Option(road.name, i)); // value = position in SIM_ROADS
  });

  // Reports
  document.getElementById("gram-form").addEventListener("submit", handleSubmit);
  document.getElementById("gram-text").addEventListener("input", updateCharCount);
  document.getElementById("search").addEventListener("input", renderFeed);
  document.getElementById("filter-category").addEventListener("change", renderFeed);
  document.getElementById("sort").addEventListener("change", renderFeed);
  document.getElementById("cta-sim").addEventListener("click", () => showView("sim"));

  // Simulator
  document.getElementById("time-slider").max = SIM_ROADS[0].arrivals.length - 1; // last slot
  document.getElementById("sim-road").addEventListener("change", renderSim);
  document.getElementById("slider-carpool").addEventListener("input", renderSim);
  document.getElementById("slider-active").addEventListener("input", renderSim);
  document.getElementById("slider-shift").addEventListener("input", renderSim);
  document.getElementById("sim-reset").addEventListener("click", resetSliders);
  document.querySelectorAll(".preset").forEach((button) =>
    button.addEventListener("click", () => applyPreset(button))
  );
  document.getElementById("time-slider").addEventListener("input", renderLanes);
  document.getElementById("play-btn").addEventListener("click", togglePlay);

  // Tabs and reset
  document.querySelectorAll(".tab").forEach((tab) =>
    tab.addEventListener("click", () => showView(tab.dataset.view))
  );
  document.getElementById("reset-btn").addEventListener("click", resetDemo);

  // Draw everything once
  renderReports();
  renderSim();
  renderPledges();
  renderFacts();
}

init();
