/* =========================================================
   Miligram — Milton traffic, fixed in small doses
   Plain JavaScript, no libraries.

   The big idea: a traffic jam is caused by the LAST FEW cars
   that push a road over its limit. So small changes by a few
   people can fix it.

   What the site does (seven pages):
   0. Home:      the landing page: big numbers, a phone preview, animated roads, a dashboard concept.
   1. Reports:   people post traffic problems ("grams") and add weight (+1 mg).
   2. Hot Spots: the weight is added up per road, on charts and on a map of Milton.
   3. Simulator: shows what happens when a few drivers change their trip,
                 including the exact time the jam clears.
   4. Pledge:    people commit to one small change and get a "dose" card.
   5. Facts:     flip cards that explain why small changes work (with sources).
   6. Why?:      the idea, how it differs from what exists, and its limits.
   Everything you post or pledge is saved in localStorage so it survives a refresh.
   ========================================================= */

// ---------- 1. Constant data ----------

// Line icons, drawn as SVG on a 24 x 24 grid.
// Icon credit: these are from Lucide (https://lucide.dev), licensed under the ISC License,
// Copyright (c) for Lucide Contributors. Some Lucide icons were derived from Feather
// (https://feathericons.com), MIT License, Copyright (c) 2013-2023 Cole Bemis.
// A few (play, stop, traffic light) were simplified or hand-drawn for this project.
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
  arrow: '<path d="M5 12h14"/><path d="m12 5 7 7-7 7"/>',
  calculator: '<rect x="4" y="2" width="16" height="20" rx="2"/><path d="M8 6h8"/><path d="M16 14v4"/><path d="M16 10h.01"/><path d="M12 10h.01"/><path d="M8 10h.01"/><path d="M12 14h.01"/><path d="M8 14h.01"/><path d="M12 18h.01"/><path d="M8 18h.01"/>',
  download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m7 10 5 5 5-5"/><path d="M12 15V3"/>',
  pill: '<path d="m10.5 20.5 10-10a4.95 4.95 0 1 0-7-7l-10 10a4.95 4.95 0 1 0 7 7Z"/><path d="m8.5 8.5 7 7"/>',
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
  {
    name: "Main St by Milton GO",
    note: "Drivers heading for the GO station parking lots before the morning trains, so the rush comes early.",
    capacity: 260,
    arrivals: [150, 200, 260, 300, 320, 310, 280, 240, 220, 200, 180, 170, 160, 150, 150, 140],
  },
  {
    name: "Britannia Rd (a lane closed for construction)",
    note: "With a lane closed for construction, the road can only pass about half as many cars as usual.",
    capacity: 220,
    arrivals: [120, 150, 180, 210, 240, 260, 270, 270, 260, 240, 210, 190, 170, 150, 140, 130],
  },
];
// Which line on the map (MAP_ROADS below) each simulator road is drawn on, in the same order as SIM_ROADS
const SIM_MAP_IDS = ["derry", "thompson", "school", "main", "britannia"];

// One-click scenarios for the simulator. road = position in SIM_ROADS, the rest are slider values (%).
const SCENARIOS = [
  { label: "The 5% tipping point", icon: "scissors", road: 0, carpool: 0, active: 5, shift: 0,
    note: "Just 5 in every 100 Derry Rd drivers walk, bike or take the bus instead." },
  { label: "School bell rush", icon: "school", road: 2, carpool: 10, active: 20, shift: 0,
    note: "At one high school, 1 in 5 families drop off a block away and walk, and 1 in 10 share the ride." },
  { label: "Milton GO crunch", icon: "train", road: 3, carpool: 15, active: 10, shift: 0,
    note: "Of the drivers heading to the GO station, 15% share a ride and 10% take the local bus or bike instead." },
  { label: "Britannia lane closure", icon: "cone", road: 4, carpool: 10, active: 0, shift: 20,
    note: "A lane is closed. 20% of drivers in the busiest times move their trip by 30 minutes, and 10% share a ride." },
];

// Small changes people can pledge.
// tripsPerWeek = rush-hour car trips one person takes out of the jam each week.
// road = the simulator road (position in SIM_ROADS) used to estimate the effect on the dose card.
const PLEDGES = [
  { id: "carpool", icon: "users", title: "Share a ride twice a week", why: "Two people, one car. Do it twice a week and you take about 1 car trip a week off the road.", tripsPerWeek: 1, road: 0 },
  { id: "active", icon: "bike", title: "Walk, bike or bus twice a week", why: "Two days a week, your car trip leaves the road completely.", tripsPerWeek: 2, road: 0 },
  { id: "shift", icon: "clock", title: "Leave 30 minutes earlier or later", why: "Your 5 trips a week move out of the busiest half hour.", tripsPerWeek: 5, road: 0 },
  { id: "stride", icon: "footprints", title: "Get dropped off a block away and walk", why: "Your 5 drop-offs a week stay out of the line in front of the school.", tripsPerWeek: 5, road: 2 },
];

// Sample pledge counts so the page isn't empty (DEMO numbers)
const SEED_PLEDGE_COUNTS = { carpool: 34, active: 52, shift: 21, stride: 46 };
const TIPPING_SHARE = 5;  // the tipping point: 5% of morning car trips (see the "Just 5% fewer cars" fact)
const SCHOOL_DAYS = 5;    // weekday mornings in a week

// The map of Milton: a SCHEMATIC drawing (not to scale) on a 600 x 380 grid.
// Each road is a straight line from one point to another: [x, y] with y going DOWN the page.
const MAP_ROADS = [
  { id: "hwy401",    name: "Highway 401",           from: [20, 40],   to: [580, 78],  highway: true },
  { id: "steeles",   name: "Steeles Ave",           from: [20, 110],  to: [580, 110] },
  { id: "main",      name: "Main St",               from: [60, 165],  to: [560, 165] },
  { id: "derry",     name: "Derry Rd",              from: [20, 225],  to: [580, 225] },
  { id: "lsl",       name: "Louis St. Laurent Ave", from: [90, 280],  to: [540, 280] },
  { id: "britannia", name: "Britannia Rd",          from: [20, 340],  to: [580, 340] },
  { id: "bronte",    name: "Bronte St",             from: [130, 110], to: [130, 360] },
  { id: "ontario",   name: "Ontario St (Hwy 25)",   from: [250, 20],  to: [250, 360] },
  { id: "thompson",  name: "Thompson Rd",           from: [370, 110], to: [370, 360] },
  { id: "jamessnow", name: "James Snow Pkwy",       from: [480, 71],  to: [480, 340], label: [486, 100] },
];
// Where to put the pin for each road in the ROADS list (the "School zone" pin stands for school streets in general)
const MAP_PINS = {
  "Derry Rd": [310, 225], "Thompson Rd": [370, 195], "Bronte St": [130, 195], "Main St": [190, 165],
  "James Snow Pkwy": [480, 195], "Steeles Ave": [190, 110], "Britannia Rd": [210, 340],
  "Louis St. Laurent Ave": [300, 280], "Ontario St (Hwy 25)": [250, 135], "Highway 401": [380, 63],
  "School zone": [430, 305],
};
const MAP_SCHOOL = [442, 305];          // the school drop-off zone in the simulator map
// Where the simulator map writes each road's wait ("6 min"), in the same order as SIM_ROADS
const SIM_BADGES = [[310, 225], [370, 195], [398, 305], [190, 165], [420, 340]];
const MAP_GO_STATION = [310, 165];      // Milton GO, on Main St
const MAP_INTERCHANGES = [[250, 56], [480, 71]]; // where Hwy 25 and James Snow meet the 401

// Fact cards: front = topic, back = explanation, source = where the fact comes from.
// Cards with a source were checked against it. Cards without one are explanations of how traffic works.
const FACTS = [
  { icon: "scale", title: "Why does one car matter?", back: "A road works fine until it's full. Once more cars arrive than can get through, the extra cars queue up, and the queue carries over into the next minutes. Economist William Vickrey described this \"bottleneck\" idea in 1969, and our simulator uses it.", source: "Vickrey, American Economic Review (1969)" },
  { icon: "scissors", title: "Just 5% fewer cars", back: "The US Federal Highway Administration says that removing even as little as 5 percent of the vehicles from a congested road lets traffic flow much more efficiently.", source: "US Federal Highway Administration, Congestion Pricing Primer" },
  { icon: "gauge", title: "The fourth-power rule", back: "A standard planning formula says the extra delay grows with the fourth power of how full a road is. In that formula, on a road at capacity, 5 percent fewer cars means about 19 percent less extra delay.", source: "Bureau of Public Roads (BPR) formula, Highway Capacity Manual" },
  { icon: "sun", title: "School holidays prove it", back: "On a 3 km stretch of Grange Road in Adelaide, the typical morning trip took 10 min 33 s in school term and 5 min 42 s in the first week of school holidays.", source: "RAA (South Australia), 2023 study" },
  { icon: "road", title: "Why not just add lanes?", back: "A 2011 study of US cities found that driving rises in proportion to new interstate highway lanes, so building more highway is unlikely to relieve congestion.", source: "Duranton & Turner, American Economic Review (2011)" },
  { icon: "cone", title: "Widening takes years", back: "Halton Region started widening Britannia Rd in Milton from two to six lanes in September 2019. The first phase alone, from Tremaine Rd to Regional Rd 25, took until February 2022. Halton's capital plan also lists widening Derry Rd from 4 to 6 lanes, from Tremaine Rd to Hwy 407, with a target year of 2031.", source: "Halton Region, as reported by Insauga (Oct 2022); Halton Region transportation capital plan, project 6804" },
  { icon: "ghost", title: "Phantom jams", back: "In a 2008 experiment, 22 cars drove around a circular road 230 m long. A stop-and-go jam appeared with no bottleneck at all and moved backward through the traffic.", source: "Sugiyama et al., New Journal of Physics (2008)" },
  { icon: "clock", title: "The 30-minute trick", back: "In a Dutch experiment, 340 regular drivers were offered about 3 to 7 euros a day to stay out of the morning rush hour. Their rush-hour driving fell by roughly half, mostly by leaving just before or after the peak.", source: "Spitsmijden experiment, Vrije Universiteit Amsterdam" },
  { icon: "school", title: "The school run", back: "In 2019, the most common way Halton kids aged 3 to 17 got to school was by car, truck or van. And school trips all land in the same half hour before the bell.", source: "Halton Region, Active transportation among children and youth (2024 report)" },
  { icon: "signpost", title: "Walk the last block", back: "The Halton District School Board tells families that even leaving the car a block or two from school and walking the rest of the way helps. That is one car fewer in the drop-off line.", source: "Halton District School Board, Walk & Wheel to School page" },
  { icon: "footprints", title: "Do kids walk to school?", back: "In 2019, 38% of Halton kids aged 3 to 17 walked, biked or used another active way to get to school at least once in the past week, compared with 32% across Ontario.", source: "Halton Region, Active transportation among children and youth (2024 report)" },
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
let activeView = "home"; // which page is showing (the animated roads only move on the page you see)
let bumpId = null;      // the report whose number just changed (it gets a small "pop")
let freshId = null;     // the report you just posted (it slides in)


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
    CATEGORIES.includes(g.category) &&   // a made-up category or road would show up as a broken bar
    ROADS.includes(g.road) &&
    Number.isFinite(g.weight) &&
    Number.isFinite(g.createdAt);
}

// Get the saved reports from the browser. If nothing usable is saved, fall back to the starter reports.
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
    if (saved && Number.isInteger(saved[p.id]) && saved[p.id] >= 0) counts[p.id] = saved[p.id]; // a whole number, not negative
  });
  return counts;
}

// Load a saved list (used for my votes and my pledges). Empty list if nothing is saved.
function loadList(key) {
  const saved = readSaved(key, []);
  if (Array.isArray(saved)) return saved;
  return [];
}

let saveWarned = false; // so the warning shows only once

// Write the reports, votes and pledges to the browser so they are still here after a refresh.
function save() {
  try {
    localStorage.setItem(GRAMS_KEY, JSON.stringify(grams));
    localStorage.setItem(VOTES_KEY, JSON.stringify(myVotes));
    localStorage.setItem(PLEDGE_COUNTS_KEY, JSON.stringify(pledgeCounts));
    localStorage.setItem(MY_PLEDGES_KEY, JSON.stringify(myPledges));
  } catch (error) {
    // Storage is blocked or full. The site still works, it just won't remember after a refresh,
    // so say so once instead of losing the user's post without a word.
    if (!saveWarned) {
      saveWarned = true;
      alert("This browser would not let us save. Your reports and pledges will be lost when you refresh.");
    }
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

// Make an SVG shape (line, circle, text...) with attributes, and add it to a parent.
// e.g. svgEl("circle", { cx: 10, cy: 10, r: 5 }, map)
function svgEl(tag, attrs, parent) {
  const node = document.createElementNS("http://www.w3.org/2000/svg", tag);
  for (const name in attrs) node.setAttribute(name, attrs[name]);
  if (parent) parent.appendChild(node);
  return node;
}

// Turn "minutes since midnight" into a clock time: 516 -> "8:36"
function clockTime(totalMinutes) {
  const rounded = Math.round(totalMinutes);
  const hours = Math.floor(rounded / 60);
  const minutes = rounded % 60;
  return hours + ":" + String(minutes).padStart(2, "0"); // padStart turns "5" into "05"
}

// Show a number with commas: 4320 -> "4,320"
function withCommas(n) {
  return Math.round(n).toLocaleString("en-CA");
}


// ---------- 5. Drawing the reports feed ----------

// Redraw the list of reports, using the search box, the category filter and the sort order.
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
    emptyMsg.textContent = grams.length === 0 ? "No reports yet. Post the first one above." : "No reports match your search or filter.";
    emptyMsg.classList.remove("hidden");
  } else {
    emptyMsg.classList.add("hidden");
  }

  // Total weight = every gram's weight added together
  countTo(document.getElementById("total-mg"), addUp(grams.map((g) => g.weight)));

  bumpId = null;  // the pop and the slide-in only happen once
  freshId = null;
}

// Build the <li> for one gram
function makeGramItem(g) {
  const li = el("li", "gram");
  if (g.weight >= HEAVY_THRESHOLD) li.classList.add("heavy"); // red border for heavy grams
  if (g.id === freshId) li.classList.add("fresh");             // a report you just posted slides in

  // Left side: weight number + button
  const weigh = el("div", "weigh");
  const weight = el("div", "weight", g.weight);
  weight.appendChild(el("small", "", " mg"));
  if (g.id === bumpId) weight.classList.add("bump");           // the number you just changed pops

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
  bumpId = id;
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
  freshId = newGram.id;
  save();

  textBox.value = "";
  updateCharCount();
  document.getElementById("sort").value = "new";   // show it right away:
  document.getElementById("search").value = "";    // newest first,
  document.getElementById("filter-category").value = ""; // with no search or filter hiding it
  renderReports();
  // On a phone the list starts below the form, so bring the new report into view
  document.getElementById("gram-list").firstElementChild.scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth", block: "nearest" });
}

// Update the 0/140 counter under the report box as you type.
function updateCharCount() {
  const length = document.getElementById("gram-text").value.length;
  setText("char-count", length + "/140");
}


// ---------- 7. Hot Spots (bar charts) ----------

// Add up weight per group. key is "road" or "category".
// Returns a list like [{ label: "Derry Rd", value: 76 }, ...], heaviest first.
function weightBy(key) {
  const totals = Object.create(null); // e.g. { "Derry Rd": 76, "Main St": 39 } (no built-in keys like "constructor")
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
  if (rows.length === 0) { container.textContent = "No reports yet."; return; }

  const max = biggest(rows.map((r) => r.value));

  rows.forEach((r) => {
    const fill = el("div", "bar-fill");
    fill.style.width = (r.value / max) * 100 + "%"; // bar length = share of the biggest
    fill.dataset.width = fill.style.width;           // remembered so growBars() can replay it

    const track = el("div", "bar-track");
    track.appendChild(fill);

    const row = el("div", "bar-row");
    let label = el("div", "bar-label", r.label);
    if (icons && icons[r.label]) label = iconText("div", "bar-label", icons[r.label], r.label);
    row.append(label, track, el("div", "bar-value", r.value + " mg"));
    container.appendChild(row);
  });
}

// Redraw everything on the Hot Spots page: the two bar charts and the map.
function renderSpots() {
  renderChart("road-chart", weightBy("road"));
  renderChart("cat-chart", weightBy("category"), CATEGORY_ICONS);
  renderSpotsMap();
}

// Draw the plain Milton map (roads, names, the 401 interchanges, the GO station) into an <svg>.
// Both maps (Hot Spots and Simulator) start from this, then add their own layer on top.
// Returns an object { roadId: line } so the simulator can recolour its roads.
function drawBaseMap(svg) {
  svg.innerHTML = "";
  svg.setAttribute("viewBox", "0 0 600 380");

  // The Niagara Escarpment runs along the west side of town
  svgEl("rect", { x: 0, y: 0, width: 34, height: 380, class: "map-escarpment" }, svg);
  const escarpment = svgEl("text", { x: 22, y: 334, class: "map-escarpment-label", transform: "rotate(-90 22 334)" }, svg);
  escarpment.textContent = "Niagara Escarpment";

  const lines = {};
  MAP_ROADS.forEach((road) => {
    lines[road.id] = svgEl("line", {
      x1: road.from[0], y1: road.from[1], x2: road.to[0], y2: road.to[1],
      class: road.highway ? "map-road highway" : "map-road",
    }, svg);
  });

  // Road names: horizontal roads get their name at the left end, vertical roads near the top
  // (a road can give its own label position if those spots are crowded)
  MAP_ROADS.forEach((road) => {
    const vertical = road.from[0] === road.to[0];
    let x = vertical ? road.from[0] + 6 : road.from[0] + 18;
    let y = vertical ? road.from[1] + 14 : road.from[1] - 7;
    if (road.label) { x = road.label[0]; y = road.label[1]; }
    const label = svgEl("text", { x: x, y: y, class: "map-label" }, svg);
    label.textContent = road.name;
  });

  MAP_INTERCHANGES.forEach((point) => {
    svgEl("circle", { cx: point[0], cy: point[1], r: 6, class: "map-interchange" }, svg);
  });

  svgEl("rect", { x: MAP_GO_STATION[0] - 7, y: MAP_GO_STATION[1] - 7, width: 14, height: 14, rx: 3, class: "map-go" }, svg);
  const go = svgEl("text", { x: MAP_GO_STATION[0], y: MAP_GO_STATION[1] + 22, class: "map-label strong", "text-anchor": "middle" }, svg);
  go.textContent = "Milton GO";

  return lines;
}

// Hot Spots map: one pin per road. The more weight (+1 mg) a road has, the bigger its pin.
function renderSpotsMap() {
  const svg = document.getElementById("spots-map");
  drawBaseMap(svg);

  const rows = weightBy("road");
  const offMap = []; // roads with no place on the map, like "Somewhere else"

  rows.forEach((r) => {
    const point = MAP_PINS[r.label];
    if (!point) {
      offMap.push(r.label + " (" + r.value + " mg)");
      return;
    }
    // Square root, so a pin with 4 times the weight is 2 times as wide (its AREA grows with the weight)
    const radius = 7 + Math.sqrt(r.value) * 2.2;

    const pin = svgEl("g", { class: "map-pin", tabindex: 0, role: "button" }, svg);
    svgEl("circle", { cx: point[0], cy: point[1], r: radius }, pin);
    const number = svgEl("text", { x: point[0], y: point[1] + 4, "text-anchor": "middle" }, pin);
    number.textContent = r.value;
    const tip = svgEl("title", {}, pin); // the tooltip when you hover
    tip.textContent = r.label + ": " + r.value + " mg. Click to see the reports.";

    // Clicking a pin jumps to the Reports page, searching for that road
    const openReports = () => {
      document.getElementById("search").value = r.label;
      document.getElementById("filter-category").value = "";
      renderFeed();
      showView("feed");
    };
    pin.addEventListener("click", openReports);
    pin.addEventListener("keydown", (event) => { if (event.key === "Enter") openReports(); });
  });

  setText("spots-offmap", offMap.length ? "Not on the map: " + offMap.join(", ") + "." : "");
}

// Redraw everything that depends on the grams
function renderReports() {
  renderFeed();
  renderSpots();
  renderPhone();
}


// ---------- 8. Rush-hour simulator ----------

// Turn a slot number into a clock time: slot 0 is "6:00", slot 1 is "6:15", ...
function slotTime(slot) {
  return clockTime(START_HOUR * 60 + slot * SLOT_MINUTES);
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

  // Example: Derry at 8:00 has 540 cars and room for 450. Shifting 25% moves 135 cars: 67.5 go to 7:30 and 67.5 to 8:30.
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

// The tipping point: the smallest share of drivers who would have to walk, bike or take the bus
// for the jam to disappear completely. We simply try 0%, 1%, 2% ... until no line is left.
function tippingPoint(road) {
  for (let percent = 0; percent <= 100; percent++) {
    const arrivals = applyChanges(road, 0, percent, 0);
    const queues = simulate(arrivals, road.capacity);
    if (jamClearMinute(queues, arrivals, road.capacity) === null) return percent; // null means "no jam"
  }
  return 100;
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

// The exact minute the line is finally empty (minutes since midnight).
// Returns null if there was never a jam, and Infinity if it is still jammed at the end of the morning.
function jamClearMinute(queues, arrivals, capacity) {
  let lastJammedSlot = -1;
  queues.forEach((q, i) => { if (q >= 1) lastJammedSlot = i; }); // less than one whole car is not a line
  if (lastJammedSlot === -1) return null;
  if (lastJammedSlot === queues.length - 1) return Infinity;

  // At the end of the last jammed slot, `left` cars are still waiting.
  // In the next slot the road passes `capacity` cars but only `arrivals` new ones come,
  // so the line shrinks by (capacity - arrivals) cars every 15 minutes.
  // Example: 140 cars left, shrinking by 150 per 15 minutes -> empty after 140 / 150 of the slot = 14 minutes.
  const nextSlot = lastJammedSlot + 1;
  const left = queues[lastJammedSlot];
  const shrinkPerSlot = capacity - arrivals[nextSlot];
  let fraction = left / shrinkPerSlot;
  if (fraction > 1) fraction = 1; // a leftover of under one car can make this a tiny bit over 1
  const slotStart = START_HOUR * 60 + nextSlot * SLOT_MINUTES;
  return slotStart + fraction * SLOT_MINUTES;
}

// Show a jam-clear minute as text, e.g. "8:36 AM"
function clearText(minute) {
  if (minute === null) return "no jam";
  if (minute === Infinity) return "after 10:00 AM";
  return clockTime(minute) + " AM";
}

// The busiest 15 minutes of the morning (the slot with the most cars arriving)
function peakSlot(arrivals) {
  let peak = 0;
  arrivals.forEach((cars, i) => { if (cars > arrivals[peak]) peak = i; });
  return peak;
}

// Read the three sliders. Returns { carpool, active, shift } as numbers (percent).
function readSliders() {
  return {
    carpool: Number(document.getElementById("slider-carpool").value),
    active: Number(document.getElementById("slider-active").value),
    shift: Number(document.getElementById("slider-shift").value),
  };
}

// Read the sliders, run the model twice (today vs. with changes), and show the results
function renderSim() {
  const road = SIM_ROADS[Number(document.getElementById("sim-road").value)];
  const s = readSliders();

  setText("sim-road-note", road.note + " It can let about " + road.capacity + " cars through every 15 minutes.");
  setText("value-carpool", s.carpool + "%");
  setText("value-active", s.active + "%");
  setText("value-shift", s.shift + "%");

  // Run the model: once for today, once with the small changes
  const newArrivals = applyChanges(road, s.carpool, s.active, s.shift);
  queuesBefore = simulate(road.arrivals, road.capacity);
  queuesAfter = simulate(newArrivals, road.capacity);

  // The three result boxes
  const hoursBefore = hoursLost(queuesBefore);
  const hoursAfter = hoursLost(queuesAfter);
  const clearBefore = jamClearMinute(queuesBefore, road.arrivals, road.capacity);
  const clearAfter = jamClearMinute(queuesAfter, newArrivals, road.capacity);
  setText("hours-before", Math.round(hoursBefore) + " h");
  setText("hours-after", Math.round(hoursAfter) + " h");
  setText("wait-before", Math.round(longestWait(queuesBefore, road.capacity)) + " min");
  setText("wait-after", Math.round(longestWait(queuesAfter, road.capacity)) + " min");
  setText("end-before", clearText(clearBefore));
  setText("end-after", clearText(clearAfter));

  // The big headline: WHEN the jam clears
  const noChange = s.carpool === 0 && s.active === 0 && s.shift === 0;
  const oldHeadline = document.getElementById("sim-headline").textContent;
  setText("sim-headline", clearHeadline(clearBefore, clearAfter, noChange));

  // The line under it: how many cars left the road vs. how much waiting disappeared
  const carsBefore = addUp(road.arrivals);
  const carsAfter = addUp(newArrivals);
  const carsCut = Math.round((carsBefore - carsAfter) / carsBefore * 100);
  let waitCut = 0;
  if (hoursBefore > 0) waitCut = Math.round((hoursBefore - hoursAfter) / hoursBefore * 100);

  // Say "the jam disappears" only when the result box agrees ("no jam").
  // If some line is left, never claim a full 100%: cap it at 99%.
  if (waitCut > 99) waitCut = 99;
  let result = waitCut + "% less time stuck in traffic.";
  if (clearAfter === null && hoursBefore > 0) result = "the jam disappears.";

  if (noChange) {
    setText("sim-subline", "Move a slider or pick a Milton scenario to see what a small change does.");
  } else if (s.carpool === 0 && s.active === 0) {
    // Only the "shift" slider is used: same number of cars, just spread out over the morning
    setText("sim-subline", "Same number of cars, just spread out: " + result);
  } else {
    const fewerCars = carsCut === 0 ? "Barely any fewer cars" : "Only " + carsCut + "% fewer cars";
    setText("sim-subline", fewerCars + ", but " + result);
  }

  // The key insight: only a small share of the cars is "extra"
  const extraCars = Math.round(carsOverLimit(road.arrivals, road.capacity));
  const extraPercent = Math.round(extraCars / carsBefore * 100);
  const tip = tippingPoint(road);
  setText("sim-tipping", tip === 0 ? "" : "To make the jam disappear completely, about " + tip + "% of drivers (1 in " + Math.round(100 / tip) + ") would need to walk, bike or take the bus.");
  if (extraCars === 0) {
    setText("sim-excess", "Today this road never goes over its limit, so there is no jam to fix.");
  } else {
    setText("sim-excess", "Today, " + extraCars + " of the " + Math.round(carsBefore) + " cars (" + extraPercent + "%) arrive over the road's limit. Those extra cars are the whole jam.");
  }

  if (document.getElementById("sim-headline").textContent !== oldHeadline) {
    replay(document.getElementById("sim-headline"), "bump");
  }

  renderMath(road, newArrivals);
  renderSimMap();
  renderSimChart();
  renderLanes();
}

// The headline sentence, e.g. "The jam clears at 8:36 AM instead of 9:29 AM: 53 minutes sooner..."
function clearHeadline(before, after, noChange) {
  if (before === null) return "This road has no jam this morning.";
  if (noChange) return "Today the jam clears at " + clearText(before) + ".";
  if (after === null) return "No jam at all, instead of a jam that lasts until " + clearText(before) + ".";
  if (after === Infinity) return "Still jammed after 10:00 AM. Try a bigger change.";
  if (before === Infinity) return "The jam clears at " + clearText(after) + " instead of lasting past 10:00 AM.";

  const saved = Math.round(before) - Math.round(after);
  return "The jam clears at " + clearText(after) + " instead of " + clearText(before) +
         ": " + saved + " minutes sooner for everyone behind you.";
}

// "Under the hood": show the real numbers going into the formulas, for the busiest 15 minutes.
function renderMath(road, newArrivals) {
  const peak = peakSlot(road.arrivals);
  const time = slotTime(peak);
  const capacity = road.capacity;

  // 1. The queue equation at the peak slot, today and with changes
  const before = queueStep(queuesBefore, road.arrivals, capacity, peak);
  const after = queueStep(queuesAfter, newArrivals, capacity, peak);
  setText("math-time", time);
  setText("math-queue-before", before);
  setText("math-queue-after", after);

  // 2. Volume-to-capacity ratio (V/C): cars wanting the road ÷ cars it can pass. Over 1.0 = a line forms.
  const vcBefore = road.arrivals[peak] / capacity;
  const vcAfter = newArrivals[peak] / capacity;
  setText("vc-before", vcBefore.toFixed(2));
  setText("vc-after", vcAfter.toFixed(2));
  // The bars go from 0 to 1.5, so 1.0 (the limit) sits two-thirds of the way along
  document.getElementById("vc-bar-before").style.width = Math.min(vcBefore / 1.5, 1) * 100 + "%";
  document.getElementById("vc-bar-after").style.width = Math.min(vcAfter / 1.5, 1) * 100 + "%";

  // How many 15-minute slots are over the limit, today and with changes
  const overBefore = road.arrivals.filter((cars) => cars > capacity).length;
  const overAfter = newArrivals.filter((cars) => cars > capacity).length;
  setText("math-over", overBefore + " → " + overAfter);

  // 3. The BPR formula: travel time = free-flow time × (1 + 0.15 × (V/C)^4)
  setText("bpr-before", "× " + bpr(vcBefore).toFixed(2));
  setText("bpr-after", "× " + bpr(vcAfter).toFixed(2));
}

// One line of the queue equation, as text: "140 + 540 − 450 = 230 cars"
function queueStep(queues, arrivals, capacity, slot) {
  let waiting = 0;
  if (slot > 0) waiting = queues[slot - 1];
  return Math.round(waiting) + " + " + Math.round(arrivals[slot]) + " − " + capacity +
         " = " + Math.round(queues[slot]) + " cars";
}

// The Bureau of Public Roads (BPR) formula: how many times longer a trip takes when the road is this full
function bpr(vc) {
  return 1 + 0.15 * Math.pow(vc, 4);
}

// The colour for a wait: 0 minutes is green, 10 minutes or more is red, and in between it slides
// through yellow and orange. In HSL colours, hue 140 is green and hue 10 is red.
function waitColour(minutes) {
  const share = Math.min(minutes / 10, 1); // 0 to 1
  const hue = 140 - share * 130;
  return "hsl(" + Math.round(hue) + ", 55%, 42%)";
}

// Simulator map: colour every simulator road by its longest wait WITH the current slider settings.
// The selected road is drawn thicker. Click a coloured road to pick it.
function renderSimMap() {
  const svg = document.getElementById("sim-map");
  const lines = drawBaseMap(svg);
  const s = readSliders();
  const selected = Number(document.getElementById("sim-road").value);

  SIM_ROADS.forEach((road, i) => {
    const queues = simulate(applyChanges(road, s.carpool, s.active, s.shift), road.capacity);
    const wait = longestWait(queues, road.capacity);
    const colour = waitColour(wait);

    const mapId = SIM_MAP_IDS[i];
    let shape;
    if (mapId === "school") {
      // The school zone isn't a whole road, so it's a dot
      shape = svgEl("circle", { cx: MAP_SCHOOL[0], cy: MAP_SCHOOL[1], r: 13 }, svg);
    } else {
      // Draw a coloured copy of the road on top of the grey one
      const base = lines[mapId];
      shape = svgEl("line", {
        x1: base.getAttribute("x1"), y1: base.getAttribute("y1"),
        x2: base.getAttribute("x2"), y2: base.getAttribute("y2"),
      }, svg);
    }
    shape.setAttribute("class", "sim-shape" + (i === selected ? " selected" : ""));
    shape.style.stroke = colour;
    if (mapId === "school") shape.style.fill = colour;

    // A little badge with the wait, e.g. "6 min"
    const point = SIM_BADGES[i];
    const badge = svgEl("g", { class: "sim-badge" }, svg);
    svgEl("rect", { x: point[0] - 24, y: point[1] - 11, width: 48, height: 22, rx: 11, style: "fill:" + colour }, badge);
    const text = svgEl("text", { x: point[0], y: point[1] + 4, "text-anchor": "middle" }, badge);
    text.textContent = wait < 0.5 ? "clear" : Math.round(wait) + " min";

    const pick = () => {
      document.getElementById("sim-road").value = i;
      setText("scenario-note", "");
      renderSim();
    };
    [shape, badge].forEach((part) => {
      const tip = svgEl("title", {}, part);
      tip.textContent = road.name + ": longest wait " + Math.round(wait) + " min. Click to pick this road.";
      part.addEventListener("click", pick);
    });
  });
}

// One-click Milton scenario: pick the road AND set the three sliders
// (the "quick fix" buttons further down only set the sliders, on whatever road is picked)
function applyScenario(scenario) {
  document.getElementById("sim-road").value = scenario.road;
  document.getElementById("slider-carpool").value = scenario.carpool;
  document.getElementById("slider-active").value = scenario.active;
  document.getElementById("slider-shift").value = scenario.shift;
  setText("scenario-note", scenario.note);
  renderSim();
}

// Make one button for each quick-fix scenario in the simulator.
function renderScenarios() {
  const row = document.getElementById("scenario-row");
  SCENARIOS.forEach((scenario) => {
    const btn = iconText("button", "scenario", scenario.icon, scenario.label);
    btn.type = "button";
    btn.addEventListener("click", () => applyScenario(scenario));
    row.appendChild(btn);
  });
}

// Build the chart once: two bars (red = today, green = with changes) for every time slot.
// We build it only once so that, later, we can just change each bar's height and the CSS
// transition makes the bars glide to their new size.
function buildSimChart() {
  const chart = document.getElementById("sim-chart");
  chart.innerHTML = "";

  for (let i = 0; i < SIM_ROADS[0].arrivals.length; i++) {
    const bars = el("div", "col-bars");
    bars.append(el("div", "col-bar before"), el("div", "col-bar after"));

    // Only label every 4th slot (6:00, 7:00, ...) so the labels don't overlap
    let label = "";
    if (i % 4 === 0) label = slotTime(i);

    const col = el("div", "col");
    col.append(bars, el("div", "col-label", label));
    chart.appendChild(col);
  }
}

// Set the height of every bar. The tallest bar is the longest line of the morning.
function renderSimChart() {
  const bars = document.querySelectorAll("#sim-chart .col-bar"); // before, after, before, after, ...
  const max = biggest(queuesBefore.concat(queuesAfter));

  for (let i = 0; i < queuesBefore.length; i++) {
    bars[i * 2].style.height = (queuesBefore[i] / max) * 100 + "%";
    bars[i * 2 + 1].style.height = (queuesAfter[i] / max) * 100 + "%";
  }
}

// Make the bars grow up from zero (used when the Simulator page opens)
function riseSimChart() {
  document.querySelectorAll("#sim-chart .col-bar").forEach((bar) => { bar.style.height = "0%"; });
  void document.getElementById("sim-chart").offsetWidth; // let the browser see the zero heights first
  renderSimChart();
}

// "230 cars waiting" (or "Traffic is flowing" when nobody waits). Whole cars only.
function waitingText(carsWaiting) {
  const cars = Math.floor(carsWaiting);
  if (cars === 0) return "Traffic is flowing";
  return cars + (cars === 1 ? " car waiting" : " cars waiting");
}

// How many car pictures to draw: one for every 10 cars waiting (and none when nobody waits)
function carsToDraw(carsWaiting) {
  return Math.ceil(Math.floor(carsWaiting) / CARS_PER_ICON);
}

// Show the two roads at the time picked on the time slider
function renderLanes() {
  const slot = Number(document.getElementById("time-slider").value);
  setText("clock", slotTime(slot));
  setText("lane-before", waitingText(queuesBefore[slot]));
  setText("lane-after", waitingText(queuesAfter[slot]));

  // Both roads use the same size of car, picked so the longest line of the morning fits
  const longest = carsToDraw(biggest(queuesBefore.concat(queuesAfter)));
  setRoadWaiting(roadBefore, carsToDraw(queuesBefore[slot]), longest);
  setRoadWaiting(roadAfter, carsToDraw(queuesAfter[slot]), longest);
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

// Stop the "play the morning" animation and put the button back to Play.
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
  setText("scenario-note", ""); // a Milton scenario's description no longer matches the sliders
  renderSim();
  // The answer sits further down the page, so scroll it into view (the sliders stay on screen)
  document.getElementById("sim-headline").scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth", block: "nearest" });
}

// Put all three sliders back to 0 and redraw the simulator.
function resetSliders() {
  document.getElementById("slider-carpool").value = 0;
  document.getElementById("slider-active").value = 0;
  document.getElementById("slider-shift").value = 0;
  setText("scenario-note", "");
  renderSim();
}


// ---------- 9. Pledges ----------

// The tipping point, in car trips per week: 5% of every morning car trip on the simulator roads.
// (The simulator roads are our demo estimates, so this goal is a demo number too.)
function tippingGoal() {
  let tripsPerMorning = 0;
  SIM_ROADS.forEach((road) => { tripsPerMorning += addUp(road.arrivals); });
  return Math.round(tripsPerMorning * SCHOOL_DAYS * TIPPING_SHARE / 100);
}

// What 5% fewer cars does to Derry Rd, worked out by the simulator itself (time saved and wait cut)
function tippingExample() {
  const road = SIM_ROADS[0];
  const before = simulate(road.arrivals, road.capacity);
  const fewer = applyChanges(road, 0, TIPPING_SHARE, 0);
  const after = simulate(fewer, road.capacity);
  const minutesSooner = Math.round(jamClearMinute(before, road.arrivals, road.capacity)) -
                        Math.round(jamClearMinute(after, fewer, road.capacity));
  const waitCut = Math.round((hoursLost(before) - hoursLost(after)) / hoursLost(before) * 100);
  return "In the simulator, " + TIPPING_SHARE + "% fewer cars on Derry Rd makes the jam clear " +
         minutesSooner + " minutes sooner and cuts the time stuck in traffic by " + waitCut + "%.";
}

// Show the pledge cards, the total trips saved, and the progress bar towards the tipping point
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
      el("p", "muted", count + " pledged (sample) · " + count * p.tripsPerWeek + (count * p.tripsPerWeek === 1 ? " trip a week" : " trips a week"))
    );

    const buttons = el("div", "pledge-buttons");
    const btn = el("button", "btn", "I pledge");
    if (myPledges.includes(p.id)) {
      btn.textContent = "";
      btn.append(icon("check"), " Pledged");
      btn.classList.add("done");

      // Already pledged: let them open their dose card again
      const cardBtn = iconText("button", "btn ghost small", "pill", "My dose card");
      cardBtn.addEventListener("click", () => openDoseCard(p));
      buttons.appendChild(cardBtn);
    }
    btn.addEventListener("click", () => togglePledge(p.id));
    buttons.prepend(btn);

    card.append(info, buttons);
    list.appendChild(card);
  });

  // Progress bar towards the tipping point (never wider than 100%)
  const goal = tippingGoal();
  let percent = tripsSaved / goal * 100;
  if (percent > 100) percent = 100;
  document.getElementById("goal-fill").style.width = percent + "%";
  document.getElementById("goal-fill").dataset.width = percent + "%"; // so growBars() can replay it
  setText("trips-saved", withCommas(tripsSaved));
  setText("goal-number", withCommas(goal));
  setText("goal-percent", Math.floor(percent) + "%");
  setText("tipping-example", tippingExample());
}

// Make a pledge, or take it back. A new pledge opens its dose card.
function togglePledge(id) {
  const pledge = PLEDGES.find((p) => p.id === id);
  if (myPledges.includes(id)) {
    pledgeCounts[id] -= 1;
    myPledges = myPledges.filter((p) => p !== id);
  } else {
    pledgeCounts[id] += 1;
    myPledges.push(id);
    openDoseCard(pledge);
  }
  save();
  renderPledges();
}

// How many hours of waiting ONE car trip fewer saves everyone else on a road.
// We run the simulator twice: normal, and with one car fewer in the busiest 15 minutes.
// That one car would have been in the line for every slot until the jam cleared,
// so removing it shortens the line by 1 car in each of those slots.
function hoursSavedPerTrip(road) {
  const oneFewer = road.arrivals.slice();
  oneFewer[peakSlot(road.arrivals)] -= 1;
  return hoursLost(simulate(road.arrivals, road.capacity)) - hoursLost(simulate(oneFewer, road.capacity));
}

// Show the "Your morning dose" card for a pledge in a pop-up, ready to download
function openDoseCard(pledge) {
  const canvas = document.getElementById("dose-canvas");
  drawDoseCard(canvas, pledge);
  // toDataURL turns the drawing into a PNG image the download link can save
  document.getElementById("dose-download").href = canvas.toDataURL("image/png");
  document.getElementById("dose-dialog").showModal();
}

// Draw the card like a little prescription label, using the <canvas> drawing API
function drawDoseCard(canvas, pledge) {
  const road = SIM_ROADS[pledge.road];
  const roadName = road.name.split(" (")[0]; // "Derry Rd (main road)" -> "Derry Rd"
  const weeklyHours = pledge.tripsPerWeek * hoursSavedPerTrip(road);

  const ctx = canvas.getContext("2d");
  const W = 600, H = 360;            // we draw on a 600 x 360 grid...
  canvas.width = W * 2;              // ...but the image is twice as big, so it looks sharp
  canvas.height = H * 2;
  ctx.scale(2, 2);
  const font = "system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif";

  // Paper and border
  ctx.fillStyle = "#faf7f0";
  ctx.fillRect(0, 0, W, H);
  ctx.strokeStyle = "#b8482a";
  ctx.lineWidth = 3;
  ctx.strokeRect(8, 8, W - 16, H - 16);

  // Green band across the top with the logo
  ctx.fillStyle = "#1f3a32";
  ctx.fillRect(8, 8, W - 16, 64);
  ctx.fillStyle = "#b8482a";
  ctx.beginPath();
  ctx.arc(44, 40, 20, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "white";
  ctx.textAlign = "center";
  ctx.font = "800 16px " + font;
  ctx.fillText("mg", 44, 46);
  ctx.textAlign = "left";
  ctx.font = "700 22px " + font;
  ctx.fillText("Miligram", 76, 38);
  ctx.font = "13px " + font;
  ctx.fillText("Milton traffic, fixed in small doses", 76, 58);
  ctx.textAlign = "right";
  ctx.font = "italic 700 34px Georgia, serif";
  ctx.fillText("Rx", W - 28, 52);

  // The label rows
  ctx.textAlign = "left";
  let y = 104;
  const row = (label, value, size) => {
    ctx.fillStyle = "#6b746f";
    ctx.font = "700 11px " + font;
    ctx.fillText(label.toUpperCase(), 28, y);
    ctx.fillStyle = "#1f2623";
    ctx.font = (size || 15) + "px " + font;
    const lineHeight = (size || 15) + 6;
    y = wrapText(ctx, value, 128, y, W - 156, lineHeight) + lineHeight + 10; // move below the last line
  };
  row("Patient", "A Milton commuter");
  row("Dose", pledge.title, 20);
  row("Where", roadName + ", weekday mornings");
  row("How often", pledge.tripsPerWeek + (pledge.tripsPerWeek === 1 ? " car trip" : " car trips") + " a week out of the rush");
  row("Effect", "Takes about " + weeklyHours.toFixed(1) + " hours of waiting off other " + roadName + " drivers every week");

  // Small print at the bottom
  ctx.fillStyle = "#6b746f";
  ctx.font = "11px " + font;
  ctx.fillText("Refills: every week.  Filled " + new Date().toLocaleDateString("en-CA", { year: "numeric", month: "short", day: "numeric" }) + ".", 28, H - 40);
  ctx.fillText("Effect estimated with the Miligram simulator, using our demo traffic numbers.", 28, H - 24);
}

// Write text on the canvas, wrapping onto new lines when it gets wider than maxWidth.
// Returns the y position of the last line.
function wrapText(ctx, text, x, y, maxWidth, lineHeight) {
  const words = text.split(" ");
  let line = "";
  words.forEach((word) => {
    const test = line ? line + " " + word : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      ctx.fillText(line, x, y);
      line = word;
      y += lineHeight;
    } else {
      line = test;
    }
  });
  ctx.fillText(line, x, y);
  return y;
}


// ---------- 10. Fact cards ----------

// Show the fact cards on the Facts page. Each card flips over when clicked or pressed.
function renderFacts() {
  const grid = document.getElementById("facts-grid");
  grid.innerHTML = "";
  FACTS.forEach((card) => {
    const front = el("div", "face front");
    const big = el("div", "fact-icon");
    big.appendChild(icon(card.icon));
    front.append(big, el("h4", "", card.title));

    const back = el("div", "face back", card.back);
    back.prepend(el("h4", "", card.title));   // repeat the title so the back makes sense on its own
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


// ---------- 11. Animation helpers ----------

// Some people ask their device for "reduced motion". If they did, we skip the animations
// (numbers jump straight to their final value, the roads show a still picture, nothing rotates).
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// Roll a number from its old value to the new one instead of jumping.
// requestAnimationFrame(step) asks the browser to call step() before the next screen refresh,
// which is about 60 times a second. Each call moves the number a little closer to the target.
let tweenCounter = 0;
function countTo(node, target, suffix) {
  const end = suffix || "";
  const from = Number(node.dataset.value) || 0; // the number is showing this right now
  node.dataset.value = target;
  const myTween = ++tweenCounter;  // a newer count on the same node cancels the older one
  node.tween = myTween;
  if (reducedMotion || from === target) {
    node.textContent = target + end;
    return;
  }

  let start = null;  // set on the first animation frame, so it uses the same clock as "now" below
  const duration = Math.min(1100, 300 + Math.abs(target - from) * 8); // big jumps take a bit longer

  function step(now) { // runs once per frame
    if (node.tween !== myTween) return;
    if (start === null) start = now;
    const t = Math.max(0, Math.min(1, (now - start) / duration));  // goes from 0 to 1 over the duration (never below 0)
    const eased = 1 - Math.pow(1 - t, 3);             // fast at first, slow at the end
    node.textContent = Math.round(from + (target - from) * eased) + end;
    if (t < 1) requestAnimationFrame(step);
  }
  requestAnimationFrame(step);
}

// Play a CSS animation again: take the class off, let the browser notice, put it back.
function replay(node, className) {
  node.classList.remove(className);
  void node.offsetWidth; // reading offsetWidth forces the browser to apply the change right now
  node.classList.add(className);
}

// Make the bars inside a box grow from zero to their real length.
function growBars(box) {
  box.querySelectorAll(".bar-fill").forEach((fill) => {
    fill.style.width = "0%";
    void fill.offsetWidth;
    fill.style.width = fill.dataset.width; // the CSS transition does the growing
  });
}

// Fade things in as they scroll into view. We add the "reveal" class here instead of in the
// HTML, so if this code ever failed the page would still be fully visible.
function setupReveal() {
  const items = document.querySelectorAll(".hero, .card, .section-head, .road-card, .step, .road-step, .versus-card, .points li, .dash-wrap");
  if (reducedMotion || !("IntersectionObserver" in window)) return;

  const watcher = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("in");
        watcher.unobserve(entry.target); // each thing only needs to appear once
      }
    });
  }, { threshold: 0.1 });

  items.forEach((item) => {
    item.classList.add("reveal");
    watcher.observe(item);
  });
}

// Tilt the phone (and slide the glows) a little to follow the mouse on the Home hero.
function setupTilt() {
  if (reducedMotion) return;
  const hero = document.getElementById("home-hero");
  hero.addEventListener("pointermove", (event) => {
    const box = hero.getBoundingClientRect();
    // x and y run from -0.5 (left / top edge) to +0.5 (right / bottom edge)
    hero.style.setProperty("--tilt-x", ((event.clientX - box.left) / box.width - 0.5).toFixed(3));
    hero.style.setProperty("--tilt-y", ((event.clientY - box.top) / box.height - 0.5).toFixed(3));
  });
  hero.addEventListener("pointerleave", () => {
    hero.style.setProperty("--tilt-x", 0);
    hero.style.setProperty("--tilt-y", 0);
  });
}

// Slide the white pill behind the active tab. The CSS transition makes it glide.
function movePill() {
  const tabs = document.querySelector(".tabs");
  const active = tabs.querySelector(".tab.active");
  tabs.style.setProperty("--pill-x", active.offsetLeft + "px");
  tabs.style.setProperty("--pill-w", active.offsetWidth + "px");
  // On a phone the tab bar scrolls sideways, so keep the active tab in the middle
  tabs.scrollTo({ left: active.offsetLeft - (tabs.clientWidth - active.offsetWidth) / 2, behavior: reducedMotion ? "auto" : "smooth" });
}


// ---------- 12. Animated roads ----------
// Each road is a <canvas> picture. The MODEL (simulate) decides how many cars are waiting.
// The picture only DRAWS that number: new cars drive in and join the line, and when the line
// gets shorter the front car drives away. The picture never invents traffic of its own.

const ROAD_HEIGHT = 108;     // pixels
const CAR_LENGTH = 34;
const CAR_WIDTH = 19;
const CAR_SPACING = 40;      // distance from one waiting car to the next
const LANE_Y = [32, 76];     // the middle of each of the two lanes (from the top)
const DRIVE_SPEED = 380;     // pixels per second
const WARM_COLORS = ["#e9a23b", "#d96c3f", "#f0e6d2", "#c9503a", "#f4c76a"]; // "today" cars
const COOL_COLORS = ["#8fd0b6", "#6fa8c9", "#f0e6d2", "#9cc5a1", "#b9d8ef"]; // "with changes" cars

const roads = [];            // every animated road on the site
let roadBefore, roadAfter;   // the two roads on the Simulator page
let homeRoadBefore, homeRoadAfter; // the two roads on the Home page
let carRoad;                 // the road on the dashboard (also on the Home page)

// Set up one animated road for a canvas. It only keeps track of its cars; drawRoad() paints them.
function createRoad(canvasId, view, colors) {
  const canvas = document.getElementById(canvasId);
  const road = {
    canvas: canvas, ctx: canvas.getContext("2d"), view: view, colors: colors,
    cars: [],        // the cars on this road right now
    waiting: 0,      // how many cars SHOULD be waiting (set by the model)
    maxCars: 20,     // the longest line we will ever draw (used to size the cars)
    timer: 0, flowTimer: 0, dash: 0,
    width: 0, dpr: 1, stopX: 0, scale: 1, spacing: CAR_SPACING,
  };
  roads.push(road);
  return road;
}

// Match the canvas to its box on the page (and to sharp high-resolution screens).
// Returns false when the page is hidden, because then there is nothing to draw on.
function layoutRoad(road) {
  const dpr = window.devicePixelRatio || 1;
  const width = road.canvas.clientWidth;
  if (width === 0) return false;
  if (road.canvas.width !== Math.round(width * dpr)) {
    road.canvas.width = Math.round(width * dpr);
    road.canvas.height = Math.round(ROAD_HEIGHT * dpr);
  }
  road.dpr = dpr;
  road.width = width;
  road.stopX = width - 64;                          // where the front car waits
  // Shrink the cars if the longest line would not fit (the cars sit in two lanes)
  const rows = Math.ceil(road.maxCars / 2);
  road.scale = Math.max(0.2, Math.min(1, (road.stopX - 24) / (rows * CAR_SPACING))); // never tiny or negative
  road.spacing = CAR_SPACING * road.scale;
  return true;
}

// Make a new car with a random colour, ready to drive in from the left.
function newCar(road, lane, x) {
  const color = road.colors[Math.floor(Math.random() * road.colors.length)];
  return { x: x, lane: lane, color: color, leaving: false, stopped: false };
}

// The x position (centre of the car) of the k-th car in line. k = 0 is the front car.
function spotX(road, k) {
  return road.stopX - (CAR_LENGTH * road.scale) / 2 - k * road.spacing;
}

// The model's number for this road changed. (The cars drive to their new places by themselves.)
function setRoadWaiting(road, cars, maxCars) {
  road.waiting = cars;
  road.maxCars = Math.max(maxCars, 2);
  if (reducedMotion) showRoadNow(road);
}

// For people who asked for less motion: skip the driving and show the final picture at once.
function showRoadNow(road) {
  if (road.view !== activeView || !layoutRoad(road)) return;
  road.cars = [];
  for (let lane = 0; lane < 2; lane++) {
    const count = lane === 0 ? Math.ceil(road.waiting / 2) : Math.floor(road.waiting / 2);
    for (let k = 0; k < count; k++) {
      const car = newCar(road, lane, spotX(road, k));
      car.stopped = true;
      road.cars.push(car);
    }
  }
  drawRoad(road);
}

// Move every car a tiny step. dt = seconds since the last picture.
function updateRoad(road, dt) {
  const half = (CAR_LENGTH * road.scale) / 2;

  // Every 0.07 seconds one car per lane may join the line or leave it. This is what makes
  // the cars arrive and leave one after another instead of all at once.
  road.timer -= dt;
  const tick = road.timer <= 0;
  if (tick) road.timer = 0.07;

  for (let lane = 0; lane < 2; lane++) { // do the same for each of the two lanes
    const want = lane === 0 ? Math.ceil(road.waiting / 2) : Math.floor(road.waiting / 2);
    // The cars waiting in this lane, front car first (the one with the biggest x)
    // "line" is a copy of this lane's waiting cars, so line.shift() only edits the copy.
    // Setting leaving = true (just below) is what makes a car drive off.
    const line = road.cars.filter((c) => c.lane === lane && !c.leaving).sort((a, b) => b.x - a.x);

    if (tick && line.length < want) road.cars.push(newCar(road, lane, -half)); // a car arrives from the left
    if (tick && line.length > want) {
      line[0].leaving = true;  // the front car drives away
      line.shift();            // ...and take it out of the line
    }

    // Every car in line drives towards its place, but never past it
    line.forEach((car, k) => {
      const spot = spotX(road, k);
      car.x = Math.min(spot, car.x + DRIVE_SPEED * dt);
      car.stopped = car.x >= spot - 0.5; // brake lights come on when the car has stopped
    });
  }

  // Cars that are leaving speed up and drive off to the right
  road.cars.forEach((car) => {
    if (car.leaving) { car.x += DRIVE_SPEED * 1.15 * dt; car.stopped = false; }
  });
  road.cars = road.cars.filter((car) => car.x < road.width + CAR_LENGTH);

  // No line at all? Let a few cars drive straight through so the road looks alive.
  if (road.waiting === 0 && !road.cars.some((car) => !car.leaving)) { // ...and nobody is still standing in line
    road.flowTimer -= dt;
    if (road.flowTimer <= 0) {
      const car = newCar(road, Math.floor(Math.random() * 2), -half);
      car.leaving = true;
      road.cars.push(car);
      road.flowTimer = 0.5 + Math.random() * 0.6;
    }
  }

  // The yellow road markings slide past when traffic flows, and almost stop in a jam
  road.dash += (road.waiting < 3 ? 90 : 12) * dt;
}

// A rectangle with round corners (we write our own so it works in every browser)
function roundedRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

// A car seen from above. The front is on the right.
function drawCar(ctx, car, road) {
  const s = road.scale;
  const length = CAR_LENGTH * s;
  const width = CAR_WIDTH * s;
  const left = car.x - length / 2;
  const top = LANE_Y[car.lane] - width / 2;

  ctx.fillStyle = "rgba(0, 0, 0, 0.28)";              // shadow
  roundedRect(ctx, left + 1, top + 3 * s, length, width, 5 * s);
  ctx.fill();
  ctx.fillStyle = car.color;                          // body
  roundedRect(ctx, left, top, length, width, 5 * s);
  ctx.fill();
  ctx.fillStyle = "rgba(15, 25, 22, 0.6)";            // windows
  roundedRect(ctx, left + length * 0.3, top + width * 0.15, length * 0.4, width * 0.7, 3 * s);
  ctx.fill();
  ctx.fillStyle = "#fff3b0";                          // headlights (front)
  ctx.fillRect(left + length - 3 * s, top + 2 * s, 3 * s, 4 * s);
  ctx.fillRect(left + length - 3 * s, top + width - 6 * s, 3 * s, 4 * s);
  ctx.fillStyle = car.stopped ? "#ff3b30" : "#8f2c26"; // brake lights (back): bright when stopped
  ctx.fillRect(left, top + 2 * s, 2.5 * s, 4 * s);
  ctx.fillRect(left, top + width - 6 * s, 2.5 * s, 4 * s);
}

// Paint one frame of a road: the asphalt, the lane lines and every car.
function drawRoad(road) {
  const ctx = road.ctx;
  const w = road.width; // layoutRoad() has already sized the canvas to match its box on the page
  const h = ROAD_HEIGHT;
  ctx.setTransform(road.dpr, 0, 0, road.dpr, 0, 0);

  const asphalt = ctx.createLinearGradient(0, 0, 0, h);
  asphalt.addColorStop(0, "#39403c");
  asphalt.addColorStop(1, "#262b28");
  ctx.fillStyle = asphalt;
  ctx.fillRect(0, 0, w, h);

  // white edge lines, and the yellow dashed line between the two lanes
  ctx.fillStyle = "rgba(255, 255, 255, 0.4)";
  ctx.fillRect(0, 5, w, 2);
  ctx.fillRect(0, h - 7, w, 2);
  ctx.strokeStyle = "rgba(242, 181, 82, 0.75)";
  ctx.lineWidth = 2;
  ctx.setLineDash([18, 16]);
  ctx.lineDashOffset = -road.dash;
  ctx.beginPath();
  ctx.moveTo(0, h / 2);
  ctx.lineTo(w, h / 2);
  ctx.stroke();
  ctx.setLineDash([]);

  // The stop line where the front car waits: red while a line is waiting, green when traffic flows
  ctx.fillStyle = road.waiting > 0 ? "#ff5a4d" : "#7be0a8";
  ctx.fillRect(road.stopX + 2, 7, 4, h - 14);

  road.cars.forEach((car) => drawCar(ctx, car, road));
}

// The Home night road: a road at night, drawn in perspective, as if a camera were gliding
// forward just above the centre line. On the left, traffic comes toward us (white headlights).
// On the right, the cars going our way are stuck in a jam (red brake lights) and we glide past them.
// This one is a picture to set the scene, not the model.
const NIGHT_NEAR = 0.6;   // anything closer than this is behind the camera
const NIGHT_FAR = 60;     // how far away the road goes
const JAM_GAP = 1.7;      // the space each car takes up in the jam
const JAM_CARS = 36;      // cars in each jammed lane
const GLIDE = 2.4;        // how fast the camera glides forward (distance every second)
const DASH_GAP = 2.6;     // one lane dash plus the space after it
const LAMP_GAP = 7;       // the distance from one street lamp to the next
const night = {
  cars: [],        // every car on the night road
  dots: [],        // fixed random spots for the stars and the town lights
  rain: [],        // the raindrops
  backdrop: null,  // everything that never moves, painted once (sky, hills, road surface)
  time: 0,         // seconds since the page opened
  travel: 0,       // how far the camera has glided so far
};

// A soft round glow, painted once and reused for every lamp. Much faster than a new gradient per light.
function makeGlow(rgb) {
  const sprite = document.createElement("canvas");
  sprite.width = 64;
  sprite.height = 64;
  const ctx = sprite.getContext("2d");
  const fade = ctx.createRadialGradient(32, 32, 0, 32, 32, 32); // bright in the middle, fading out
  fade.addColorStop(0, "rgba(" + rgb + ", 1)");
  fade.addColorStop(0.22, "rgba(" + rgb + ", 0.5)");
  fade.addColorStop(1, "rgba(" + rgb + ", 0)");
  ctx.fillStyle = fade;
  ctx.fillRect(0, 0, 64, 64);
  return sprite;
}

// Set up the Home night road once: the glows, the stars, the rain and the cars in the jam.
function createNightRoad() {
  night.white = makeGlow("255, 240, 212");  // headlights
  night.red = makeGlow("255, 46, 34");      // tail lights
  night.amber = makeGlow("255, 184, 104");  // street lamps
  for (let i = 0; i < 150; i++) night.dots.push({ x: Math.random(), y: Math.random(), size: Math.random() });
  for (let i = 0; i < 90; i++) night.rain.push({ x: Math.random() * 1.2, y: Math.random(), speed: 0.9 + Math.random() * 0.9 });

  // Left side: two lanes coming toward us. Every car in a lane has the same speed, so they never bump.
  [-1.65, -0.6].forEach((lane, index) => {
    let distance = 3 + Math.random() * 6;
    while (distance < NIGHT_FAR) {
      night.cars.push({ lane: lane, distance: distance, speed: index === 0 ? 5 : 7.5, away: false });
      distance += 6 + Math.random() * 9;
    }
  });
  // Right side: two lanes going our way, bumper to bumper.
  [0.6, 1.65].forEach((lane, index) => {
    for (let i = 0; i < JAM_CARS; i++) {
      night.cars.push({ lane: lane, distance: NIGHT_NEAR + i * JAM_GAP + index * 0.8, speed: 0, away: true, beat: index * 1.9 });
    }
  });
}

// Perspective: turn a spot on the road into a spot on the screen.
// lane = how far left (-) or right (+) of the middle of the road. distance = how far away it is.
// Something twice as far away is drawn half as big, and half as far below the horizon.
function project(lane, distance) {
  const scale = 1 / distance;
  return {
    x: night.vanishX + lane * night.laneWidth * scale,
    y: night.horizon + night.depth * scale,
    scale: scale,
  };
}

// Paint one strip of the road between two lane positions, from a near distance to a far one.
function paintStrip(ctx, laneA, laneB, near, far, colour) {
  const a = project(laneA, near);
  const b = project(laneB, near);
  const c = project(laneB, far);
  const d = project(laneA, far);
  ctx.fillStyle = colour;
  ctx.beginPath();
  ctx.moveTo(a.x, a.y);
  ctx.lineTo(b.x, b.y);
  ctx.lineTo(c.x, c.y);
  ctx.lineTo(d.x, d.y);
  ctx.fill();
}

// Paint everything that never changes onto a spare canvas, once. Each frame just copies it.
function paintBackdrop() {
  const w = night.width;
  const h = night.height;
  const horizon = night.horizon;
  night.backdrop = document.createElement("canvas");
  night.backdrop.width = w;
  night.backdrop.height = h;
  const ctx = night.backdrop.getContext("2d");

  // 1. The sky: almost black at the top, with the warm glow of the town along the horizon.
  const sky = ctx.createLinearGradient(0, 0, 0, horizon);
  sky.addColorStop(0, "#04070b");
  sky.addColorStop(0.65, "#0a141e");
  sky.addColorStop(1, "#33261a");
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, w, horizon);
  night.dots.slice(0, 90).forEach((star) => {
    ctx.fillStyle = "rgba(255, 255, 255, " + (0.12 + star.size * 0.45) + ")";
    ctx.fillRect(star.x * w, star.y * horizon * 0.7, 1 + star.size, 1 + star.size);
  });

  // 2. The Niagara Escarpment: the long ridge behind Milton, as a dark outline against the sky.
  ctx.fillStyle = "#070b0c";
  ctx.beginPath();
  ctx.moveTo(0, horizon);
  for (let x = 0; x <= w + 8; x += 8) {
    const ridge = 0.05 + 0.022 * Math.sin(x * 0.0031 + 1.2) + 0.006 * Math.sin(x * 0.019);
    ctx.lineTo(x, horizon - ridge * h);
  }
  ctx.lineTo(w + 8, horizon);
  ctx.fill();

  // 3. The dark ground on both sides, then the lights of the town sitting on the horizon.
  ctx.fillStyle = "#060908";
  ctx.fillRect(0, horizon, w, h - horizon);
  ctx.globalCompositeOperation = "lighter"; // "lighter" adds light on top of light, so glows build up
  night.dots.slice(90).forEach((lamp) => {
    const radius = 2 + lamp.size * 5;
    ctx.globalAlpha = 0.2 + lamp.size * 0.5;
    ctx.drawImage(lamp.size > 0.45 ? night.amber : night.white, lamp.x * w - radius, horizon - lamp.y * 0.022 * h - radius, radius * 2, radius * 2);
  });
  ctx.globalAlpha = 1;
  ctx.globalCompositeOperation = "source-over";

  // 4. The road: wet asphalt, white edge lines and a double yellow centre line.
  //    (These lines run the whole way, so they look the same while the camera moves.)
  const asphalt = ctx.createLinearGradient(0, horizon, 0, h);
  asphalt.addColorStop(0, "#0c1110");
  asphalt.addColorStop(1, "#181f1e");
  paintStrip(ctx, -2.45, 2.45, NIGHT_NEAR, 600, asphalt);
  paintStrip(ctx, -2.32, -2.26, NIGHT_NEAR, 600, "rgba(255, 255, 255, 0.34)");
  paintStrip(ctx, 2.26, 2.32, NIGHT_NEAR, 600, "rgba(255, 255, 255, 0.34)");
  paintStrip(ctx, -0.07, -0.04, NIGHT_NEAR, 600, "rgba(226, 176, 62, 0.5)");
  paintStrip(ctx, 0.04, 0.07, NIGHT_NEAR, 600, "rgba(226, 176, 62, 0.5)");
}

// The things that slide toward the camera as it glides forward: the lane dashes and the street lamps.
// "night.travel % DASH_GAP" is how far we are into the current dash, so the pattern repeats smoothly.
function drawRoadside(ctx) {
  const dashShift = night.travel % DASH_GAP;
  for (let far = NIGHT_NEAR + DASH_GAP - dashShift; far < NIGHT_FAR; far += DASH_GAP) {
    const near = Math.max(NIGHT_NEAR, far - 1);            // each dash is 1 long
    paintStrip(ctx, -1.15, -1.1, near, far, "rgba(255, 255, 255, 0.42)");
    paintStrip(ctx, 1.1, 1.15, near, far, "rgba(255, 255, 255, 0.42)");
  }

  // Street lamps, far ones first: a post, an arm over the road, a glow, and a pool of light below.
  const lampShift = night.travel % LAMP_GAP;
  for (let distance = 0.45 + LAMP_GAP * 8 - lampShift; distance > 0.45; distance -= LAMP_GAP) {
    [-2.9, 2.9].forEach((lane) => {
      const foot = project(lane, distance);
      const tall = night.laneWidth * 2.3 * foot.scale;                        // height of the post on screen
      const reach = (lane < 0 ? 1 : -1) * night.laneWidth * 0.8 * foot.scale; // the arm points at the road
      ctx.strokeStyle = "#1a2120";
      ctx.lineWidth = Math.max(1, 7 * foot.scale);
      ctx.beginPath();
      ctx.moveTo(foot.x, foot.y);
      ctx.lineTo(foot.x, foot.y - tall);
      ctx.lineTo(foot.x + reach, foot.y - tall);
      ctx.stroke();
      ctx.globalCompositeOperation = "lighter";
      const glow = Math.max(3, night.laneWidth * 0.3 * foot.scale);
      ctx.drawImage(night.amber, foot.x + reach - glow, foot.y - tall - glow, glow * 2, glow * 2);
      const pool = project(lane * 0.5, distance);                             // where its light lands
      const poolWide = night.laneWidth * 3.4 * foot.scale;
      const poolTall = poolWide * Math.min(0.9, night.depth / (distance * night.laneWidth)) * 0.7; // flatter far away
      ctx.globalAlpha = 0.1;
      ctx.drawImage(night.amber, pool.x - poolWide / 2, pool.y - poolTall / 2, poolWide, poolTall);
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = "source-over";
    });
  }
}

// One car at night: a dark shape, two lamps, and their reflection on the wet road.
function drawNightCar(ctx, car) {
  const spot = project(car.lane, car.distance);        // where its wheels touch the road
  const wide = night.laneWidth * 0.56 * spot.scale;    // how wide the car looks from here
  const tall = wide * 0.66;
  const left = spot.x - wide / 2;

  ctx.fillStyle = "#090d0d";
  ctx.fillRect(left, spot.y - tall * 0.6, wide, tall * 0.56);                    // the body
  ctx.fillRect(left + wide * 0.11, spot.y - tall, wide * 0.78, tall * 0.45);     // the cabin on top
  ctx.fillStyle = "#17212a";
  ctx.fillRect(left + wide * 0.17, spot.y - tall * 0.93, wide * 0.66, tall * 0.3); // the window

  const sprite = car.away ? night.red : night.white;
  const bright = car.away ? (car.braking ? 1 : 0.5) : 1;       // brake lights are brighter than tail lights
  const lampY = spot.y - tall * (car.away ? 0.44 : 0.3);
  const glow = Math.max(2.2, wide * (car.away ? (car.braking ? 0.46 : 0.36) : 0.62));
  ctx.globalCompositeOperation = "lighter";
  [left + wide * 0.13, left + wide * 0.87].forEach((lampX) => {
    ctx.globalAlpha = bright;
    ctx.drawImage(sprite, lampX - glow, lampY - glow, glow * 2, glow * 2);      // the lamp
    ctx.globalAlpha = bright * 0.3;
    ctx.drawImage(sprite, lampX - glow * 0.5, spot.y, glow, glow * 3.4);        // its reflection, stretched down the wet road
    if (!car.away) {
      ctx.globalAlpha = 0.5;
      ctx.drawImage(sprite, lampX - glow * 2.6, lampY - glow * 0.1, glow * 5.2, glow * 0.2); // a thin flare, like a camera lens
    }
  });
  if (!car.away) {                                              // the pool of light headlights throw ahead
    ctx.globalAlpha = 0.12;
    ctx.drawImage(sprite, spot.x - wide * 1.4, spot.y - wide * 0.1, wide * 2.8, wide * 1.7);
  }
  ctx.globalAlpha = 1;
  ctx.globalCompositeOperation = "source-over";
}

// Rain: thin streaks falling across the whole picture, pushed a little to the left by the wind.
function drawRain(ctx, dt) {
  ctx.strokeStyle = "rgba(190, 215, 255, 0.13)";
  ctx.lineWidth = 1;
  ctx.beginPath();                                 // one path for every drop, then a single stroke: fast
  night.rain.forEach((drop) => {
    drop.y += drop.speed * dt;
    if (drop.y > 1.1) { drop.y = -0.1; drop.x = Math.random() * 1.2; } // fell off the bottom: start again at the top
    const x = drop.x * night.width - drop.y * night.height * 0.16;
    const y = drop.y * night.height;
    const length = 12 + drop.speed * 14;
    ctx.moveTo(x, y);
    ctx.lineTo(x - length * 0.16, y + length);
  });
  ctx.stroke();
}

// Paint one frame of the night road. dt is the seconds since the last frame.
function drawNightRoad(dt) {
  const canvas = document.getElementById("night-road");
  const width = canvas.clientWidth;
  const height = canvas.clientHeight;
  if (width === 0) return;                         // the Home page is hidden right now
  if (canvas.width !== width || canvas.height !== height || !night.backdrop) {
    canvas.width = width;                          // normal (not high) resolution: a page-sized canvas is slow on phones
    canvas.height = height;
    night.width = width;
    night.height = height;
    // The horizon is the line where the road meets the sky. On narrow screens the words are stacked
    // on top of the phone, so the road starts lower down, below the words.
    night.horizon = Math.round(height * (window.innerWidth <= 980 ? 0.66 : 0.4));
    night.depth = height - night.horizon;          // the screen space between the horizon and the bottom edge
    night.vanishX = width * 0.56;                  // the point every lane runs toward
    night.laneWidth = Math.max(width * 0.19, 170); // how wide one lane looks right under the camera
    paintBackdrop();
  }
  night.time += dt;
  night.travel += GLIDE * dt;                      // the camera glides forward a little every frame
  const ctx = canvas.getContext("2d");
  ctx.drawImage(night.backdrop, 0, 0);
  drawRoadside(ctx);

  const jamLength = JAM_CARS * JAM_GAP;
  night.cars.forEach((car) => {
    if (car.away) {
      // Stop and go: the lane creeps forward, stops, then creeps again. We glide faster than it creeps,
      // so every car slides toward us and passes under the camera.
      const creep = Math.max(0, Math.sin(night.time * 0.8 + car.beat));
      car.speed = 1.6 * creep * creep;
      car.distance += (car.speed - GLIDE) * dt;
      if (car.distance < NIGHT_NEAR) car.distance += jamLength;   // passed under the camera: join the far end of the queue
      // Brake lights ripple back through the queue, the way a real stop-and-go wave does.
      car.braking = Math.sin(night.time * 2.4 + (car.distance + night.travel) * 0.55 + car.beat) > 0;
    } else {
      car.distance -= (car.speed + GLIDE) * dt;                   // they drive toward us while we glide toward them
      if (car.distance < NIGHT_NEAR) car.distance += NIGHT_FAR;   // passed under the camera: come back at the horizon
    }
  });
  night.cars.sort((a, b) => b.distance - a.distance); // far cars first, so near cars are drawn on top of them
  night.cars.forEach((car) => drawNightCar(ctx, car));
  drawRain(ctx, dt);
}

// The animation loop. The browser calls this before every screen refresh.
let lastFrame = 0;
// Is any part of this element on the screen right now?
function onScreen(element) {
  const box = element.getBoundingClientRect();
  return box.bottom > 0 && box.top < window.innerHeight;
}

// The main animation loop. It runs every frame and redraws only the roads you can see.
function animateRoads(now) {
  requestAnimationFrame(animateRoads); // schedule the next picture first, so one error can not stop the animation
  const dt = Math.min(0.05, (now - lastFrame) / 1000); // seconds since the last picture (at most 0.05)
  lastFrame = now;
  if (activeView === "home" && onScreen(document.getElementById("night-road"))) drawNightRoad(dt); // no work for a road nobody can see
  roads.forEach((road) => {
    if (road.view !== activeView) return;  // only the roads on the page you are looking at
    if (!layoutRoad(road)) return;
    updateRoad(road, dt);
    drawRoad(road);
  });
}


// ---------- 13. Home page (the landing page and the app preview) ----------

let homeBefore = [];        // the Derry Rd morning today (cars waiting in each slot)
let homeAfter = [];         // ...and if 1 in 10 drivers walk, bike or take the bus
let homeNumbers = {};       // the big numbers shown on the Home page
let homeStep = 0;           // where the Home page animation is in its loop
let homeTimer = null;
let phoneIndex = 0;         // which phone screen is showing (0, 1 or 2)
let phoneTimer = null;
const PHONE_TITLES = ["Reports", "Hot Spots", "Simulator"];
const HOME_STEPS = 19;      // 16 time slots + a short pause at the end before the loop restarts

// Run the model for Derry Rd, twice. These numbers feed the whole Home page,
// so what the Home page says is always what the Simulator would say.
function computeHome() {
  const road = SIM_ROADS[0];
  homeBefore = simulate(road.arrivals, road.capacity);
  homeAfter = simulate(applyChanges(road, 0, 10, 0), road.capacity); // 10% walk, bike or bus

  const hoursBefore = hoursLost(homeBefore);
  const hoursAfter = hoursLost(homeAfter);
  homeNumbers = {
    extra: Math.round(carsOverLimit(road.arrivals, road.capacity) / addUp(road.arrivals) * 100),
    cut: Math.round((hoursBefore - hoursAfter) / hoursBefore * 100),
    before: Math.round(hoursBefore),
    after: Math.round(hoursAfter),
    tipping: tippingPoint(road),
  };
  setText("home-tipping", "about " + homeNumbers.tipping + "% of drivers (1 in " + Math.round(100 / homeNumbers.tipping) + ")");
}

// Count the four big numbers up from zero
function playHomeStats() {
  [
    ["home-extra", homeNumbers.extra],
    ["home-cut", homeNumbers.cut],
    ["home-hours-before", homeNumbers.before],
    ["home-hours-after", homeNumbers.after],
  ].forEach(([id, value]) => {
    const node = document.getElementById(id);
    node.dataset.value = 0;
    countTo(node, value);
  });
}

// Show one moment of the morning on the two Home roads
function setHomeSlot(slot) {
  setText("home-clock", slotTime(slot));
  setText("home-count-before", waitingText(homeBefore[slot]));
  setText("home-count-after", waitingText(homeAfter[slot]));
  const longest = carsToDraw(biggest(homeBefore));
  setRoadWaiting(homeRoadBefore, carsToDraw(homeBefore[slot]), longest);
  setRoadWaiting(homeRoadAfter, carsToDraw(homeAfter[slot]), longest);
  setRoadWaiting(carRoad, carsToDraw(homeBefore[slot]), longest);
  updateCarPlay(slot);
}

// The dashboard shows the same Derry Rd morning, one moment at a time
function updateCarPlay(slot) {
  const road = SIM_ROADS[0];
  const delayNow = homeBefore[slot] / road.capacity * SLOT_MINUTES; // minutes a driver would wait right now
  const lastSlot = homeBefore.length - 1;
  const delayLater = homeBefore[Math.min(slot + SHIFT_SLOTS, lastSlot)] / road.capacity * SLOT_MINUTES; // 30 minutes later
  const saved = Math.round(delayNow - delayLater);

  setText("cp-time", slotTime(slot));
  setText("cp-count", waitingText(homeBefore[slot]));
  const cars = homeBefore[slot];
  const delayText = cars < 1 ? "No delay" : delayNow < 1 ? "Under 1 min" : "+" + Math.round(delayNow) + " min";
  setText("cp-delay", delayText);
  setText("cp-cut", homeNumbers.cut + "% less time stuck");
  setText("cp-meter-label", cars < 1 ? "No delay" : delayNow < 1 ? "Under 1 min" : Math.round(delayNow) + " min");
  document.getElementById("cp-meter-fill").style.width = Math.min(100, delayNow / 12 * 100) + "%"; // full bar = 12 minutes

  if (saved >= 1) {
    setText("cp-tip-title", "Leave 30 minutes later");
    setText("cp-tip-sub", "Saves about " + saved + " min on Derry Rd.");
  } else if (cars >= 1) {
    setText("cp-tip-title", "Share a ride or take the bus");
    setText("cp-tip-sub", "Fewer cars means a shorter line.");
  } else {
    setText("cp-tip-title", "Good time to drive");
    setText("cp-tip-sub", "No line on Derry Rd.");
  }
}

// The dashboard is drawn at a fixed width: 820 pixels, or a narrower, stacked 400 pixels on a phone
// (style.css decides). If the screen is still smaller, we shrink the whole picture to fit.
function fitCarPlay() {
  const wrap = document.getElementById("dash-wrap");
  const dash = wrap.querySelector(".dash");
  const width = wrap.clientWidth;
  if (width === 0) return;                         // the Home page is hidden right now
  const scale = Math.min(1, width / dash.offsetWidth);
  wrap.style.setProperty("--dash-scale", scale);
  wrap.style.height = dash.offsetHeight * scale + "px"; // shrink the box too, so there is no empty gap
}

// Start the Home page: count up the numbers and begin stepping through the morning.
function startHome() {
  stopHome();
  playHomeStats();
  if (reducedMotion) {
    // No moving picture: show the worst moment of the morning instead
    setHomeSlot(homeBefore.indexOf(biggest(homeBefore)));
    return;
  }
  homeStep = 0;
  setHomeSlot(0);
  homeTimer = setInterval(() => {
    homeStep = (homeStep + 1) % HOME_STEPS;
    setHomeSlot(Math.min(homeStep, homeBefore.length - 1)); // the last steps just wait at 9:45
  }, 900);
}

// Stop stepping through the morning on the Home page.
function stopHome() {
  clearInterval(homeTimer);
  homeTimer = null;
}

// Build the three little screens inside the phone from the REAL data on the site
function renderPhone() {
  // Screen 0: the three heaviest reports
  const reports = document.getElementById("screen-0");
  reports.innerHTML = "";
  reports.appendChild(el("p", "m-title", "Sample reports"));
  grams.slice().sort((a, b) => b.weight - a.weight).slice(0, 3).forEach((g) => {
    const weight = el("div", "m-weight", g.weight);
    weight.appendChild(el("small", "", "mg"));
    const text = el("div", "m-text");
    text.append(el("span", "", g.text), el("small", "", g.road)); // textContent, so posts can't inject HTML
    const row = el("div", "m-gram");
    row.append(weight, text);
    reports.appendChild(row);
  });

  // Screen 1: the roads with the most weight
  const spots = document.getElementById("screen-1");
  spots.innerHTML = "";
  spots.appendChild(el("p", "m-title", "Sample hot spots"));
  const rows = weightBy("road").slice(0, 5);
  const max = biggest(rows.map((r) => r.value));
  rows.forEach((r) => {
    const fill = el("div", "m-fill");
    fill.style.width = (r.value / max) * 100 + "%";
    const track = el("div", "m-track");
    track.appendChild(fill);
    const top = el("div", "m-bar-top");
    top.append(el("span", "", r.label), el("span", "", r.value + " mg"));
    const bar = el("div", "m-bar");
    bar.append(top, track);
    spots.appendChild(bar);
  });

  // Screen 2: the Simulator result for Derry Rd
  const sim = document.getElementById("screen-2");
  sim.innerHTML = "";
  sim.appendChild(el("p", "m-title", "Derry Rd, 1 in 10 switch"));
  sim.appendChild(el("div", "m-big", homeNumbers.cut + "%"));
  sim.appendChild(el("p", "m-note", "less time stuck in traffic (model estimate)"));
  [["Today", homeNumbers.before, 100, "red"], ["With the change", homeNumbers.after, homeNumbers.after / homeNumbers.before * 100, ""]].forEach(([label, hours, percent, color]) => {
    const fill = el("div", "m-fill " + color);
    fill.style.width = percent + "%";
    const track = el("div", "m-track");
    track.appendChild(fill);
    const top = el("div", "m-bar-top");
    top.append(el("span", "", label), el("span", "", hours + " h lost"));
    const bar = el("div", "m-bar");
    bar.append(top, track);
    sim.appendChild(bar);
  });
}

// Show one of the three phone screens (index 0, 1 or 2) and update its dot and title.
function setPhoneScreen(index) {
  phoneIndex = index;
  document.querySelectorAll(".screen").forEach((s, i) => s.classList.toggle("active", i === index));
  document.querySelectorAll(".dot").forEach((d, i) => d.classList.toggle("active", i === index));
  setText("phone-title", PHONE_TITLES[index]);
}

// Move to the next phone screen every 4 seconds
function startPhone() {
  stopPhone();
  if (reducedMotion) return;
  phoneTimer = setInterval(() => setPhoneScreen((phoneIndex + 1) % 3), 4200);
}

// Stop the phone from flipping between screens on its own.
function stopPhone() {
  clearInterval(phoneTimer);
  phoneTimer = null;
}


// ---------- 14. Tabs ----------

const VIEWS = ["home", "sim", "feed", "spots", "pledge", "facts", "about"];

// Switch to a different page (tab) of the site
function showView(name) {
  const unknown = !VIEWS.includes(name);   // a made-up address like #nonsense is corrected to Home
  if (unknown) name = "home";
  activeView = name;

  document.querySelectorAll(".view").forEach((v) => v.classList.remove("active"));
  document.querySelectorAll(".tab").forEach((t) => { t.classList.remove("active"); t.removeAttribute("aria-current"); });
  document.getElementById("view-" + name).classList.add("active");
  document.querySelectorAll(".tab").forEach((t) => {
    if (t.dataset.view === name) { t.classList.add("active"); t.setAttribute("aria-current", "page"); }
  });
  movePill();

  // Stop what must not keep running on other pages...
  if (name !== "sim") stopPlay();
  if (name !== "home") { stopHome(); stopPhone(); }

  // ...and start what belongs to this page
  if (name === "home") { fitCarPlay(); startHome(); startPhone(); if (reducedMotion) drawNightRoad(0); }
  if (name === "sim") riseSimChart();
  if (name === "spots") growBars(document.getElementById("view-spots"));
  if (name === "pledge") growBars(document.getElementById("view-pledge"));
  if (reducedMotion) roads.forEach(showRoadNow);

  // Each page gets its own history entry, so the browser Back button moves between pages.
  // (A corrected address replaces the entry instead, so Back is never stuck.)
  try {
    if (window.location.hash !== "#" + name) history[unknown ? "replaceState" : "pushState"](null, "", "#" + name);
  } catch (error) { /* some browsers block this: fine */ }
  window.scrollTo(0, 0);
}


// ---------- 15. Start the app ----------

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
  document.getElementById("search").value = "";            // a leftover search or filter would hide the reports
  document.getElementById("filter-category").value = "";
  document.getElementById("sort").value = "weight";
  renderReports();
  renderPledges();
  showView("feed");
}

// Runs once when the page loads: wires up every button and slider, then opens the page named in the address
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

  // Simulator. Moving a slider by hand clears the scenario description, because it no longer matches.
  const changedByHand = () => { setText("scenario-note", ""); renderSim(); };
  document.getElementById("time-slider").max = SIM_ROADS[0].arrivals.length - 1; // last slot
  document.getElementById("sim-road").addEventListener("change", changedByHand);
  document.getElementById("slider-carpool").addEventListener("input", changedByHand);
  document.getElementById("slider-active").addEventListener("input", changedByHand);
  document.getElementById("slider-shift").addEventListener("input", changedByHand);
  document.getElementById("sim-reset").addEventListener("click", resetSliders);
  document.querySelectorAll(".preset").forEach((button) =>
    button.addEventListener("click", () => applyPreset(button))
  );
  document.getElementById("time-slider").addEventListener("input", renderLanes);
  document.getElementById("play-btn").addEventListener("click", togglePlay);
  document.getElementById("cta-pledge").addEventListener("click", () => showView("pledge"));
  renderScenarios();

  // Dose card pop-up
  document.getElementById("dose-close").addEventListener("click", () => document.getElementById("dose-dialog").close());

  // Tabs, and every button or card that says data-goto="somewhere" (the Home page has many)
  document.querySelectorAll(".tab").forEach((tab) =>
    tab.addEventListener("click", () => showView(tab.dataset.view))
  );
  document.querySelectorAll("[data-goto]").forEach((item) =>
    item.addEventListener("click", () => showView(item.dataset.goto))
  );
  document.querySelector(".brand").addEventListener("keydown", (event) => {
    if (event.key === "Enter" || event.key === " ") { event.preventDefault(); showView("home"); }
  });
  document.getElementById("reset-btn").addEventListener("click", resetDemo);

  // Home page: the phone's dots, and pausing the rotation while the mouse is over the phone
  document.querySelectorAll(".dot").forEach((dot) =>
    dot.addEventListener("click", () => {
      setPhoneScreen(Number(dot.dataset.screen)); // the rotation is paused while the pointer is over the dots
    })
  );
  const stage = document.querySelector(".phone-stage");
  stage.addEventListener("pointerenter", stopPhone);
  stage.addEventListener("pointerleave", () => { if (activeView === "home") startPhone(); });
  const dots = document.querySelector(".phone-dots");   // the dots sit outside the phone, so pause for them too
  dots.addEventListener("pointerenter", stopPhone);
  dots.addEventListener("pointerleave", () => { if (activeView === "home") startPhone(); });

  // The four animated roads, and the chart that is built once
  roadBefore = createRoad("road-before", "sim", WARM_COLORS);
  roadAfter = createRoad("road-after", "sim", COOL_COLORS);
  homeRoadBefore = createRoad("home-road-before", "home", WARM_COLORS);
  homeRoadAfter = createRoad("home-road-after", "home", COOL_COLORS);
  carRoad = createRoad("car-road", "home", WARM_COLORS);
  createNightRoad();
  buildSimChart();

  // Draw everything once
  computeHome();
  renderReports();
  renderSim();
  renderPledges();
  renderFacts();

  // Animation extras
  setupReveal();
  setupTilt();
  window.addEventListener("resize", () => {
    movePill();
    fitCarPlay();
    if (reducedMotion) { roads.forEach(showRoadNow); drawNightRoad(0); }
  });
  if (!reducedMotion) requestAnimationFrame(animateRoads); // start the road animation loop

  setupWalk();

  // Open on the page named in the address (e.g. ...#sim), or on Home. The Back and Forward
  // buttons (and a typed address) change the hash, so we follow it from then on.
  showView(window.location.hash.slice(1));
  window.addEventListener("hashchange", () => showView(window.location.hash.slice(1)));

  // Pause the timers while the browser tab is hidden, and start them again when it comes back
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) { stopHome(); stopPhone(); stopPlay(); }
    else if (activeView === "home") { startHome(); startPhone(); }
  });
}

// ---------- 16. Walkthrough (a guided 2-minute tour of the site, for presenting) ----------

// The six steps of the tour, in the same order and with the same times as our pitch.
// at = the second the step starts. seconds = how long it gets.
// view = the page to open. spot = the thing on that page to scroll to and put a gold ring around.
const WALK_STEPS = [
  { at: 0, seconds: 25, tag: "Problem", view: "home", spot: null,
    title: "Home page. Touch nothing.",
    note: "Let the night road play: the red side is the jam. Say: Milton jams every morning. Up 20.7% in five years." },
  { at: 25, seconds: 30, tag: "Insight", view: "home", spot: "walk-figures",
    title: "Point at the three numbers under the title.",
    note: "5% · 86% · 355 → 50 h. Say: a jam is made by the last few cars, 300 of 5,990." },
  { at: 55, seconds: 30, tag: "Show it", view: "sim", spot: "sim-headline", press: '.preset[data-active="10"][data-carpool="0"]',
    title: "Tap Try the simulator, then 1 in 10 walk, bike or bus.",
    note: "Read the headline: clears 38 minutes sooner, 86% less time stuck. Point at the line below: 17%, 1 in 6." },
  { at: 85, seconds: 20, tag: "Different", view: "home", spot: "walk-town",
    title: "Tap Home, scroll to Built for the Town.",
    note: "Four cards: one built, three planned. Say: maps help one driver. We help the Town." },
  { at: 105, seconds: 10, tag: "Honest + close", view: "home", spot: "walk-fine",
    title: "Stay there. Point at the small print under the cards.",
    note: "Say: estimates, a prototype, no partnerships, API and GPS planned. Milton + gram." },
  { at: 115, seconds: 5, tag: "Hand off", view: "sim", spot: "walk-math", open: true,
    title: "Tap Simulator, open Under the hood: the live equations.",
    note: "Leave 140 + 540 − 450 = 230 on screen and step back. Your teammates start from that line." },
];
const WALK_TOTAL = 120;   // the whole tour is 2 minutes

// What the walkthrough is doing right now
const walk = {
  step: 0,          // which step is showing (0 is the first)
  elapsed: 0,       // seconds on the clock
  running: false,   // is the clock ticking?
  timer: null,      // the setInterval that ticks it
  clockZero: 0,     // the moment (performance.now) that counts as 0:00 on the clock
};

// Seconds as a clock, e.g. 85 -> "1:25"
function walkClock(seconds) {
  seconds = Math.floor(seconds);
  return Math.floor(seconds / 60) + ":" + String(seconds % 60).padStart(2, "0");
}

function setupWalk() {
  document.getElementById("walk-open").addEventListener("click", openWalk);
  document.getElementById("walk-close").addEventListener("click", closeWalk);
  document.getElementById("walk-next").addEventListener("click", () => goToStep(walk.step + 1));
  document.getElementById("walk-back").addEventListener("click", () => goToStep(walk.step - 1));
  document.getElementById("walk-clock-btn").addEventListener("click", () => { if (walk.running) pauseWalk(); else startWalk(); });
  // The arrow keys move between steps and Escape closes the tour (but not while typing or moving a slider)
  document.addEventListener("keydown", (event) => {
    if (!document.body.classList.contains("walking")) return;
    const tag = event.target.tagName;
    if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
    if (event.key === "ArrowRight") goToStep(walk.step + 1);
    if (event.key === "ArrowLeft") goToStep(walk.step - 1);
    if (event.key === "Escape") closeWalk();
  });
}

// Open the bar on step 1 with the clock at 0:00 (it starts when you press Start)
function openWalk() {
  document.body.classList.add("walking");
  document.getElementById("walk-open").hidden = true;
  document.getElementById("walk-bar").hidden = false;
  goToStep(0);
}

function closeWalk() {
  pauseWalk();
  walk.elapsed = 0;
  document.body.classList.remove("walking");
  document.getElementById("walk-bar").hidden = true;
  document.getElementById("walk-open").hidden = false;
  document.querySelectorAll(".walk-spot").forEach((node) => node.classList.remove("walk-spot"));
}

// Jump to a step (Back, Next or the arrow keys). The clock jumps to that step's start time too.
function goToStep(index) {
  if (index < 0 || index >= WALK_STEPS.length) return;
  walk.step = index;
  walk.elapsed = WALK_STEPS[index].at;
  walk.clockZero = performance.now() - walk.elapsed * 1000;
  showStep();
}

// Show the current step: open its page, do its click, ring its spot, and write its words in the bar.
function showStep() {
  const step = WALK_STEPS[walk.step];
  if (activeView !== step.view) showView(step.view);                  // open the page (showView also scrolls to the top)
  if (step.press) document.querySelector(step.press).click();         // press the quick-fix button, like a visitor would
  const spot = step.spot ? document.getElementById(step.spot) : null;
  if (step.open && spot) spot.open = true;                            // unfold the "Under the hood" panel

  document.querySelectorAll(".walk-spot").forEach((node) => node.classList.remove("walk-spot"));
  if (spot) spot.classList.add("walk-spot");
  // Wait a moment for the page to settle, then bring the spot to the middle of the screen
  setTimeout(() => {
    if (WALK_STEPS[walk.step] !== step) return;                       // already moved on to another step
    if (spot) spot.scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth", block: "center" });
    else window.scrollTo(0, 0);
  }, 150);

  setText("walk-time", walkClock(step.at));
  setText("walk-tag", step.tag);
  setText("walk-title", step.title);
  setText("walk-note", step.note);
  setText("walk-count", "Step " + (walk.step + 1) + " of " + WALK_STEPS.length);
  document.getElementById("walk-back").disabled = walk.step === 0;
  document.getElementById("walk-next").disabled = walk.step === WALK_STEPS.length - 1;
  drawWalkClock();
}

function startWalk() {
  if (walk.elapsed >= WALK_TOTAL) return;                             // the 2 minutes are up
  walk.running = true;
  walk.clockZero = performance.now() - walk.elapsed * 1000;
  walk.timer = setInterval(tickWalk, 250);
  drawWalkClock();
}

function pauseWalk() {
  clearInterval(walk.timer);
  walk.running = false;
  drawWalkClock();
}

// Four times a second: move the clock on, and when it reaches the next step's time, show that step.
function tickWalk() {
  walk.elapsed = (performance.now() - walk.clockZero) / 1000;
  if (walk.elapsed >= WALK_TOTAL) { walk.elapsed = WALK_TOTAL; pauseWalk(); }
  const next = WALK_STEPS[walk.step + 1];
  if (next && walk.elapsed >= next.at) { walk.step += 1; showStep(); }
  drawWalkClock();
}

function drawWalkClock() {
  const step = WALK_STEPS[walk.step];
  const left = Math.max(0, Math.ceil(step.at + step.seconds - walk.elapsed));
  setText("walk-clock", walkClock(walk.elapsed) + " / " + walkClock(WALK_TOTAL));
  setText("walk-left", left + " s left");
  let label = "Start";
  if (walk.running) label = "Pause";
  else if (walk.elapsed > 0) label = "Resume";
  setText("walk-clock-btn", label);
}

init();
