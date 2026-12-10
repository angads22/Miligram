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

// Line icons, drawn as SVG on a 24 x 24 grid (in the style of the free Lucide icon set).
// Each one is the inside of an <svg>. The icon() helper in section 4 turns a name into an icon.
const ICONS = {
  car: '<path d="M19 17h2c.6 0 1-.4 1-1v-3c0-.9-.7-1.7-1.5-1.9C18.7 10.6 16 10 16 10s-1.3-1.4-2.2-2.3c-.5-.4-1.1-.7-1.8-.7H5c-.6 0-1.1.4-1.4.9l-1.4 2.9A3.7 3.7 0 0 0 2 12v4c0 .6.4 1 1 1h2"/><circle cx="7" cy="17" r="2"/><path d="M9 17h6"/><circle cx="17" cy="17" r="2"/>',
  school: '<path d="M14 22v-4a2 2 0 1 0-4 0v4"/><path d="m18 10 3.447 1.724a1 1 0 0 1 .553.894V20a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2v-7.382a1 1 0 0 1 .553-.894L6 10"/><path d="M18 5v17"/><path d="m4 6 7.106-3.553a2 2 0 0 1 1.788 0L20 6"/><path d="M6 5v17"/><circle cx="12" cy="9" r="2"/>',
  trafficLight: '<rect x="7" y="2" width="10" height="20" rx="3"/><circle cx="12" cy="7" r="1.5"/><circle cx="12" cy="12" r="1.5"/><circle cx="12" cy="17" r="1.5"/>',
  cone: '<path d="M9.3 6h5.4"/><path d="M8.2 11h7.6"/><path d="M10.5 2h3l4.5 16H6z"/><path d="M3 18h18v3H3z"/>',
  bus: '<path d="M8 6v6"/><path d="M15 6v6"/><path d="M2 12h19.6"/><path d="M18 18h3s.5-1.7.8-2.8c.1-.4.2-.8.2-1.2 0-.4-.1-.8-.2-1.2l-1.4-5C20.1 6.8 19.1 6 18 6H4a2 2 0 0 0-2 2v10h3"/><circle cx="7" cy="18" r="2"/><path d="M9 18h5"/><circle cx="16" cy="18" r="2"/>',
  bike: '<circle cx="18.5" cy="17.5" r="3.5"/><circle cx="5.5" cy="17.5" r="3.5"/><circle cx="15" cy="5" r="1"/><path d="M12 17.5V14l-3-3 4-3 2 3h2"/>',
  users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
  clock: '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
  footprints: '<path d="M4 16v-2.38C4 11.5 2.97 10.5 3 8c.03-2.72 1.49-6 4.5-6C9.37 2 10 3.8 10 5.5c0 3.11-2 5.66-2 8.68V16a2 2 0 1 1-4 0Z"/><path d="M20 20v-2.38c0-2.12 1.03-3.12 1-5.62-.03-2.72-1.49-6-4.5-6C14.63 6 14 7.8 14 9.5c0 3.11 2 5.66 2 8.68V20a2 2 0 1 0 4 0Z"/><path d="M16 17h4"/><path d="M4 13h4"/>',
  mapPin: '<path d="M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0"/><circle cx="12" cy="10" r="3"/>',
  check: '<path d="M20 6 9 17l-5-5"/>',
  checkCircle: '<circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/>',
  alert: '<path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3"/><path d="M12 9v4"/><path d="M12 17h.01"/>',
  play: '<path d="M6 3l14 9-14 9z" fill="currentColor"/>',
  stop: '<rect x="5" y="5" width="14" height="14" rx="2" fill="currentColor"/>',
  scale: '<path d="m16 16 3-8 3 8c-.87.65-1.92 1-3 1s-2.13-.35-3-1Z"/><path d="m2 16 3-8 3 8c-.87.65-1.92 1-3 1s-2.13-.35-3-1Z"/><path d="M7 21h10"/><path d="M12 3v18"/><path d="M3 7h2c2 0 5-1 7-2 2 1 5 2 7 2h2"/>',
  scissors: '<circle cx="6" cy="6" r="3"/><path d="M8.12 8.12 12 12"/><path d="M20 4 8.12 15.88"/><circle cx="6" cy="18" r="3"/><path d="M14.8 14.8 20 20"/>',
  gauge: '<path d="m12 14 4-4"/><path d="M3.34 19a10 10 0 1 1 17.32 0"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.34 17.66-1.41 1.41"/><path d="m19.07 4.93-1.41 1.41"/>',
  road: '<path d="M4 21 8 3"/><path d="M20 21 16 3"/><path d="M12 4v2"/><path d="M12 10v3"/><path d="M12 17v3"/>',
  ghost: '<path d="M9 10h.01"/><path d="M15 10h.01"/><path d="M12 2a8 8 0 0 0-8 8v12l3-3 2.5 2.5L12 19l2.5 2.5L17 19l3 3V10a8 8 0 0 0-8-8z"/>',
  signpost: '<path d="M12 13v8"/><path d="M12 3v3"/><path d="M18 6a2 2 0 0 1 1.387.56l2.307 2.22a1 1 0 0 1 0 1.44l-2.307 2.22A2 2 0 0 1 18 13H6a2 2 0 0 1-1.387-.56l-2.306-2.22a1 1 0 0 1 0-1.44l2.306-2.22A2 2 0 0 1 6 6z"/>',
  trendingUp: '<path d="M22 7 13.5 15.5 8.5 10.5 2 17"/><path d="M16 7h6v6"/>',
  train: '<path d="M8 3.1V7a4 4 0 0 0 8 0V3.1"/><path d="m9 15-1-1"/><path d="m15 15 1-1"/><path d="M9 19c-2.8 0-5-2.2-5-5v-4a8 8 0 0 1 16 0v4c0 2.8-2.2 5-5 5Z"/><path d="m8 19-2 3"/><path d="m16 19 2 3"/>',
  calculator: '<rect x="4" y="2" width="16" height="20" rx="2"/><path d="M8 6h8"/><path d="M16 14v4"/><path d="M16 10h.01"/><path d="M12 10h.01"/><path d="M8 10h.01"/><path d="M12 14h.01"/><path d="M8 14h.01"/><path d="M12 18h.01"/><path d="M8 18h.01"/>',
};

// Kinds of traffic problem a gram can be about
const CATEGORIES = [
  "Rush-hour jam",
  "School drop-off",
  "Lights & turns",
  "Construction",
  "Transit gap",
  "Walk & bike gap",
];

// The icon shown next to each kind of problem
const CATEGORY_ICONS = {
  "Rush-hour jam": "car",
  "School drop-off": "school",
  "Lights & turns": "trafficLight",
  "Construction": "cone",
  "Transit gap": "bus",
  "Walk & bike gap": "bike",
};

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
  { text: "Derry Rd is stop-and-go every morning around 8. It takes 15 minutes to go a few blocks.", category: "Rush-hour jam", road: "Derry Rd", weight: 52 },
  { text: "The drop-off line at school backs up onto the street at 8:15 and blocks the bike lane.", category: "School drop-off", road: "School zone", weight: 41 },
  { text: "The left-turn light from Thompson onto Derry only lets about four cars through.", category: "Lights & turns", road: "Thompson Rd", weight: 33 },
  { text: "Louis St. Laurent is packed with parents' cars right when school starts.", category: "School drop-off", road: "Louis St. Laurent Ave", weight: 30 },
  { text: "My bus gets to the GO station just after the train leaves, so we drive instead.", category: "Transit gap", road: "Main St", weight: 27 },
  { text: "There's no safe bike route across Derry, so I get driven 1.5 km to school.", category: "Walk & bike gap", road: "Derry Rd", weight: 24 },
  { text: "James Snow Pkwy backs up at the 401 ramp around 5 pm.", category: "Rush-hour jam", road: "James Snow Pkwy", weight: 22 },
  { text: "Construction squeezes Britannia into one lane right at rush hour.", category: "Construction", road: "Britannia Rd", weight: 19 },
  { text: "Cars turning into the plaza on Main St block the lane behind them.", category: "Lights & turns", road: "Main St", weight: 12 },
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
  { id: "carpool", icon: "users", title: "Share a ride twice a week", why: "Two people, one car. Do it twice a week and you take about 1 car trip a week off the road.", tripsPerWeek: 1 },
  { id: "active", icon: "bike", title: "Walk, bike or bus twice a week", why: "Two days a week, your car trip leaves the road completely.", tripsPerWeek: 2 },
  { id: "shift", icon: "clock", title: "Leave 30 minutes earlier or later", why: "Your 5 trips a week move out of the busiest half hour.", tripsPerWeek: 5 },
  { id: "stride", icon: "footprints", title: "Get dropped off a block away and walk", why: "Your 5 drop-offs a week stay out of the line in front of the school.", tripsPerWeek: 5 },
];

// Sample pledge counts so the page isn't empty (DEMO numbers)
const SEED_PLEDGE_COUNTS = { carpool: 34, active: 52, shift: 21, stride: 46 };
const PLEDGE_GOAL = 1000; // trips per week we are aiming for

// Fact cards: front = topic, back = explanation, source = where the fact comes from.
// Cards with a source were checked against it. Cards without one are explanations of how traffic works.
const FACTS = [
  { icon: "scale", title: "Why does one car matter?", back: "A road works fine until it's full. Once more cars arrive than can get through, the extra cars queue up, and the queue carries over into the next minutes. Economist William Vickrey described this \"bottleneck\" idea in 1969, and our simulator uses it.", source: "Vickrey, American Economic Review (1969)" },
  { icon: "scissors", title: "Just 5% fewer cars", back: "The US Federal Highway Administration says that removing even as little as 5 percent of the vehicles from a congested road lets traffic flow much more efficiently.", source: "US Federal Highway Administration, Congestion Pricing Primer" },
  { icon: "gauge", title: "The fourth-power rule", back: "A standard planning formula says the extra delay grows with the fourth power of how full a road is. In that formula, on a road at capacity, 5 percent fewer cars means about 19 percent less extra delay.", source: "Bureau of Public Roads (BPR) formula, Highway Capacity Manual" },
  { icon: "sun", title: "School holidays prove it", back: "On a 3 km stretch of Grange Road in Adelaide, the typical morning trip took 10 min 33 s in school term and 5 min 42 s in the first week of school holidays.", source: "RAA (South Australia), 2023 study" },
  { icon: "road", title: "Why not just add lanes?", back: "A 2011 study of US cities found that driving rises in proportion to new interstate highway lanes, so building more highway is unlikely to relieve congestion.", source: "Duranton & Turner, American Economic Review (2011)" },
  { icon: "cone", title: "Widening takes years", back: "Halton Region started widening Britannia Rd in Milton to six lanes in 2019. The first phase finished in February 2022 and the rest is still under construction. Its capital plan also lists widening Derry Rd from 4 to 6 lanes, with a target year of 2031.", source: "Halton Region, Britannia Road project page and capital plan" },
  { icon: "ghost", title: "Phantom jams", back: "In a 2008 experiment, 22 cars drove around a 230 m circular track at about 30 km/h. A stop-and-go jam appeared with no bottleneck at all and moved backward through the traffic.", source: "Sugiyama et al., New Journal of Physics (2008)" },
  { icon: "clock", title: "The 30-minute trick", back: "In a Dutch experiment, 340 regular drivers were offered about 3 to 7 euros a day to stay out of the morning rush hour. Their rush-hour driving fell by roughly half, mostly by leaving just before or after the peak.", source: "Spitsmijden experiment, Vrije Universiteit Amsterdam" },
  { icon: "school", title: "The school run", back: "Metrolinx estimates that 20 percent of morning traffic in the Toronto region is connected to getting students to school.", source: "Metrolinx" },
  { icon: "signpost", title: "Drop-off zones", back: "The Town of Milton says drop-off zones at select schools are meant to improve safety and reduce congestion, and the Halton District School Board suggests \"Walk a Block\" drop-offs.", source: "Town of Milton, School traffic safety page" },
  { icon: "footprints", title: "Do kids walk to school?", back: "In 2019, 38% of Halton kids aged 3 to 17 said they walked, biked or used another active way to get to school at least once in the past week.", source: "Halton Region, Active transportation among children and youth" },
  { icon: "users", title: "Carpool math", back: "Two people sharing one car removes a whole car. If 1 in 10 drivers paired up, 1 in 20 cars would disappear." },
  { icon: "trendingUp", title: "Milton keeps growing", back: "Milton had 132,979 people in the 2021 census, up 20.7% from 110,128 in 2016. New houses get built much faster than new roads.", source: "Statistics Canada 2021 census, as reported by Halton Region" },
  { icon: "train", title: "GO train and local bus", back: "Metrolinx describes the Milton GO line as weekday rush-hour service. Milton Transit has run seven days a week since September 7, 2025, when Sunday service started.", source: "Metrolinx; Town of Milton news release" },
  { icon: "calculator", title: "How our simulator works", back: "Every 15 minutes, cars arrive and the road lets a fixed number through. Whatever is left over waits for the next 15 minutes. Traffic engineers call this a queue model." },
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
const CARS_PER_ICON = 10;  // in the animation, one car icon stands for 10 cars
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

// A saved report is only trusted if it has every field the page needs.
// (Without this check, damaged saved data could break the whole page.)
function isValidGram(g) {
  return Boolean(g) &&
    typeof g.id === "string" &&
    typeof g.text === "string" &&
    typeof g.category === "string" &&
    typeof g.road === "string" &&
    Number.isFinite(g.weight) &&
    Number.isFinite(g.createdAt);
}

function loadGrams() {
  const saved = readSaved(GRAMS_KEY, null);
  if (Array.isArray(saved) && saved.every(isValidGram)) {
    // Older saves had an emoji in front of the category ("🚗 Rush-hour jam"). Remove it.
    saved.forEach((g) => { g.category = g.category.replace(/^[^A-Za-z]+/, ""); });
    return saved;
  }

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

// Make an SVG icon from the ICONS list, e.g. icon("car").
// It is drawn in the text colour around it (see .icon in style.css).
function icon(name) {
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.setAttribute("viewBox", "0 0 24 24");
  svg.setAttribute("class", "icon");
  svg.setAttribute("aria-hidden", "true"); // screen readers read the text next to it instead
  svg.innerHTML = ICONS[name];             // safe: ICONS is our own fixed list, never user input
  return svg;
}

// Make an element with an icon followed by text, e.g. a chip with a map pin and a road name
function iconText(tag, className, iconName, text) {
  const node = el(tag, className);
  node.append(icon(iconName), " " + text);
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
    btn.textContent = "";
    btn.append(icon("check"), " weighed");
  }
  btn.addEventListener("click", () => toggleVote(g.id));

  weigh.append(weight, btn);

  // Right side: text + tags
  const body = el("div", "gram-body");
  body.appendChild(el("p", "", g.text));
  const meta = el("div", "meta");
  meta.append(
    iconText("span", "chip cat", CATEGORY_ICONS[g.category] || "alert", g.category),
    iconText("span", "chip", "mapPin", g.road),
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
    updateCharCount();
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
// icons is optional: a lookup like CATEGORY_ICONS to put an icon in front of each label.
function renderChart(containerId, rows, icons) {
  const container = document.getElementById(containerId);
  container.innerHTML = "";

  const max = biggest(rows.map((r) => r.value));

  rows.forEach((r) => {
    const fill = el("div", "bar-fill");
    fill.style.width = (r.value / max) * 100 + "%"; // bar length = share of the biggest

    const track = el("div", "bar-track");
    track.appendChild(fill);

    const row = el("div", "bar-row");
    let label = el("div", "bar-label", r.label);
    if (icons && icons[r.label]) label = iconText("div", "bar-label", icons[r.label], r.label);
    row.append(label, track, el("div", "bar-value", r.value + " mg"));
    container.appendChild(row);
  });
}

function renderSpots() {
  renderChart("road-chart", weightBy("road"));
  renderChart("cat-chart", weightBy("category"), CATEGORY_ICONS);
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

  // Say "the jam disappears" only when the result box agrees ("no jam").
  // If some line is left, never claim a full 100%: cap it at 99%.
  if (waitCut > 99) waitCut = 99;
  let result = waitCut + "% less time stuck in traffic.";
  if (jamEnd(queuesAfter) === "no jam" && hoursBefore > 0) result = "the jam disappears.";

  if (carpool === 0 && active === 0 && shift === 0) {
    setText("sim-headline", "Move a slider to see what a small change does.");
  } else if (carpool === 0 && active === 0) {
    // Only the "shift" slider is used: same number of cars, just spread out over the morning
    setText("sim-headline", "Same number of cars, just spread out: " + result);
  } else {
    const fewerCars = carsCut === 0 ? "Barely any fewer cars" : "Only " + carsCut + "% fewer cars";
    setText("sim-headline", fewerCars + ", but " + result);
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

// Draw one road as a row of car icons
function drawLane(id, carsWaiting) {
  const lane = document.getElementById(id);
  lane.innerHTML = "";

  const cars = Math.floor(carsWaiting); // whole cars only, so the number and the icons agree
  if (cars === 0) {
    lane.append(icon("checkCircle"), el("span", "lane-text", "Traffic is flowing"));
    return;
  }
  const iconCount = Math.ceil(cars / CARS_PER_ICON); // one car icon for every 10 cars
  for (let i = 0; i < iconCount; i++) lane.appendChild(icon("car"));
  lane.appendChild(el("span", "lane-text", cars + (cars === 1 ? " car waiting" : " cars waiting")));
}

// Show "Play the morning" or "Stop" on the play button, with the matching icon
function setPlayButton(playing) {
  const btn = document.getElementById("play-btn");
  btn.innerHTML = "";
  if (playing) {
    btn.append(icon("stop"), " Stop");
  } else {
    btn.append(icon("play"), " Play the morning");
  }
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
  setPlayButton(true);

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
  setPlayButton(false);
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
      iconText("h3", "", p.icon, p.title),
      el("p", "", p.why),
      el("p", "muted", count + " people pledged · " + count * p.tripsPerWeek + " trips a week")
    );

    const btn = el("button", "btn", "I pledge");
    if (myPledges.includes(p.id)) {
      btn.textContent = "";
      btn.append(icon("check"), " Pledged");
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
    const big = el("div", "fact-icon");
    big.appendChild(icon(card.icon));
    front.append(big, el("h4", "", card.title));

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
  // Turn every <span data-icon="..."> in index.html into its SVG icon
  document.querySelectorAll("[data-icon]").forEach((spot) => spot.replaceWith(icon(spot.dataset.icon)));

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
