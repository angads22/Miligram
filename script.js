/* =========================================================
   Miligram — Milton, in small doses
   Plain JavaScript, no libraries.

   How it works:
   1. "grams" are small posts about Milton problems/tips.
   2. Each +1 mg adds weight. Heavier grams sort to the top.
   3. Everything is saved in localStorage so it survives refresh.
   ========================================================= */

// ---------- 1. Constant data ----------

// Categories a gram can belong to (emoji makes them easy to scan)
const CATEGORIES = [
  "🚆 Transit",
  "🚗 Roads & Traffic",
  "🚸 Walking & Safety",
  "🌲 Nature & Trails",
  "🏫 Schools & Growth",
  "🛍️ Local Business",
  "💡 Newcomer Tip",
];

// Milton neighbourhoods (used for the neighbourhood scale)
const HOODS = [
  "Old Milton / Downtown",
  "Timberlea",
  "Dorset Park",
  "Beaty",
  "Clarke",
  "Coates",
  "Dempsey",
  "Harrison",
  "Hawthorne Village",
  "Willmott",
  "Scott",
  "Ford",
  "All of Milton",
];

// Sample grams so the site isn't empty on first load.
// These are DEMO posts. Check real facts before presenting.
const SEED_GRAMS = [
  { text: "Local bus leaves the GO station just before my train pulls in. 25 min wait for the next one.", category: "🚆 Transit", hood: "Old Milton / Downtown", weight: 38 },
  { text: "No GO trains on the Milton line on weekends, so going to Toronto means driving to another line.", category: "🚆 Transit", hood: "All of Milton", weight: 52 },
  { text: "Crosswalk by the school on my street has no crossing guard after 3:30.", category: "🚸 Walking & Safety", hood: "Willmott", weight: 21 },
  { text: "Kelso parking fills up by 10am on nice Saturdays. Go early or bike.", category: "🌲 Nature & Trails", hood: "All of Milton", weight: 17 },
  { text: "Our school has more portables than I can count.", category: "🏫 Schools & Growth", hood: "Ford", weight: 29 },
  { text: "Derry Rd at rush hour moves slower than walking.", category: "🚗 Roads & Traffic", hood: "Harrison", weight: 33 },
  { text: "Main Street farmers' market on Saturdays in the summer is the best thing about downtown.", category: "🛍️ Local Business", hood: "Old Milton / Downtown", weight: 14 },
  { text: "New here? The library card is free and gets you way more than books.", category: "💡 Newcomer Tip", hood: "All of Milton", weight: 11 },
  { text: "No sidewalk on part of my walk to the plaza, so I end up walking on the road shoulder.", category: "🚸 Walking & Safety", hood: "Scott", weight: 9 },
];

// Field-guide cards: front = question/topic, back = local knowledge
const GUIDE = [
  { emoji: "🚆", title: "The GO train schedule", back: "The Milton GO line mostly runs at weekday rush hour, in the rush-hour direction. Check the schedule before you plan a trip outside those times." },
  { emoji: "⛰️", title: "That big ridge", back: "It's the Niagara Escarpment, a UNESCO World Biosphere Reserve. Kelso, Rattlesnake Point and Crawford Lake are all close by." },
  { emoji: "🚴", title: "The velodrome", back: "Milton has the Mattamy National Cycling Centre, a world-class indoor track that was built for the 2015 Pan Am Games." },
  { emoji: "🥕", title: "Saturday mornings", back: "In season, the downtown farmers' market fills Main Street. Locals go early." },
  { emoji: "📈", title: "Why everything's new", back: "Milton is one of the fastest-growing towns in Canada. Roads, schools and transit are still catching up, and that's why Miligram exists." },
  { emoji: "🚜", title: "Country roots", back: "Country Heritage Park shows Milton's farming history, from before the subdivisions." },
  { emoji: "📚", title: "Library hack", back: "A Milton Public Library card is free for residents. Ask about borrowing things other than books." },
  { emoji: "🧭", title: "East vs west of the 401", back: "Locals often describe where they live by which side of the 401 or the escarpment it's on. Learn it and you'll sound like you've been here forever." },
];

const STORAGE_KEY = "miligram-data-v1";
const VOTES_KEY = "miligram-votes-v1";
const HEAVY_THRESHOLD = 25; // grams this heavy get a red border


// ---------- 2. State (the data the app is using right now) ----------

let grams = loadGrams();          // array of gram objects
let myVotes = loadVotes();        // ids of grams this browser already weighed


// ---------- 3. Saving & loading ----------

// Load grams from localStorage, or use the seed data the first time.
function loadGrams() {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (saved) return JSON.parse(saved);

  // First visit: give each seed gram an id and a fake "posted" time
  return SEED_GRAMS.map((g, i) => ({
    ...g,
    id: "seed-" + i,
    createdAt: Date.now() - (i + 1) * 3600 * 1000, // i+1 hours ago
  }));
}

function loadVotes() {
  const saved = localStorage.getItem(VOTES_KEY);
  return saved ? JSON.parse(saved) : [];
}

function save() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(grams));
  localStorage.setItem(VOTES_KEY, JSON.stringify(myVotes));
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

// Fill a <select> with options. firstOption is optional (e.g. "All categories").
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


// ---------- 5. Drawing the feed ----------

function renderFeed() {
  const list = document.getElementById("gram-list");
  const search = document.getElementById("search").value.toLowerCase();
  const category = document.getElementById("filter-category").value;
  const sortBy = document.getElementById("sort").value;

  // Step 1: filter
  let visible = grams.filter((g) => {
    const matchesSearch = g.text.toLowerCase().includes(search) || g.hood.toLowerCase().includes(search);
    const matchesCategory = category === "" || g.category === category;
    return matchesSearch && matchesCategory;
  });

  // Step 2: sort (copy first with [...] so we don't reorder the real array)
  visible = [...visible].sort((a, b) =>
    sortBy === "weight" ? b.weight - a.weight : b.createdAt - a.createdAt
  );

  // Step 3: draw
  list.innerHTML = "";
  visible.forEach((g) => list.appendChild(makeGramItem(g)));

  document.getElementById("empty-msg").classList.toggle("hidden", visible.length > 0);
  document.getElementById("total-mg").textContent = totalWeight();
}

// Build the <li> for one gram
function makeGramItem(g) {
  const li = el("li", "gram" + (g.weight >= HEAVY_THRESHOLD ? " heavy" : ""));

  // Left side: weight number + button
  const weigh = el("div", "weigh");
  const weight = el("div", "weight", g.weight);
  weight.appendChild(el("small", "", " mg"));

  const alreadyVoted = myVotes.includes(g.id);
  const btn = el("button", "weigh-btn" + (alreadyVoted ? " voted" : ""), alreadyVoted ? "✓ weighed" : "+1 mg");
  btn.title = alreadyVoted ? "Click to take your weight back" : "Me too — add weight";
  btn.addEventListener("click", () => toggleVote(g.id));

  weigh.append(weight, btn);

  // Right side: text + tags
  const body = el("div", "gram-body");
  body.appendChild(el("p", "", g.text));
  const meta = el("div", "meta");
  meta.append(
    el("span", "chip cat", g.category),
    el("span", "chip", "📍 " + g.hood),
    el("span", "", timeAgo(g.createdAt))
  );
  body.appendChild(meta);

  li.append(weigh, body);
  return li;
}

function totalWeight() {
  return grams.reduce((sum, g) => sum + g.weight, 0);
}


// ---------- 6. Actions ----------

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
  renderAll();
}

// Handle the "Post gram" form
function handleSubmit(event) {
  event.preventDefault(); // stop the page from reloading

  const textBox = document.getElementById("gram-text");
  const text = textBox.value.trim();
  if (!text) return;

  const newGram = {
    id: "g-" + Date.now(),
    text: text,
    category: document.getElementById("gram-category").value,
    hood: document.getElementById("gram-hood").value,
    weight: 1, // your own post starts with your own milligram
    createdAt: Date.now(),
  };

  grams.push(newGram);
  myVotes.push(newGram.id);
  save();

  textBox.value = "";
  updateCharCount();
  document.getElementById("sort").value = "new"; // show it right away
  renderAll();
}

function updateCharCount() {
  const length = document.getElementById("gram-text").value.length;
  document.getElementById("char-count").textContent = length + "/140";
}


// ---------- 7. The Scale (bar charts) ----------

// Add up weight per group, e.g. per neighbourhood or per category
function weightBy(key) {
  const totals = {};
  grams.forEach((g) => {
    totals[g[key]] = (totals[g[key]] || 0) + g.weight;
  });
  // Turn {name: total} into a sorted list of [name, total]
  return Object.entries(totals).sort((a, b) => b[1] - a[1]);
}

function renderChart(containerId, rows) {
  const container = document.getElementById(containerId);
  container.innerHTML = "";
  const max = Math.max(1, ...rows.map((r) => r[1]));

  rows.forEach(([label, value]) => {
    const row = el("div", "bar-row");
    const track = el("div", "bar-track");
    const fill = el("div", "bar-fill");
    fill.style.width = (value / max) * 100 + "%";
    track.appendChild(fill);
    row.append(el("div", "bar-label", label), track, el("div", "bar-value", value + " mg"));
    container.appendChild(row);
  });
}

function renderScale() {
  renderChart("hood-chart", weightBy("hood"));
  renderChart("cat-chart", weightBy("category"));
}


// ---------- 8. Field guide ----------

function renderGuide() {
  const grid = document.getElementById("guide-grid");
  grid.innerHTML = "";
  GUIDE.forEach((card) => {
    const flip = el("div", "flip");
    const inner = el("div", "flip-inner");

    const front = el("div", "face front");
    front.append(el("div", "emoji", card.emoji), el("h4", "", card.title));

    const back = el("div", "face back", card.back);

    inner.append(front, back);
    flip.appendChild(inner);
    flip.addEventListener("click", () => flip.classList.toggle("flipped"));
    grid.appendChild(flip);
  });
}


// ---------- 9. Tabs ----------

function showView(name) {
  document.querySelectorAll(".view").forEach((v) => v.classList.remove("active"));
  document.querySelectorAll(".tab").forEach((t) => t.classList.remove("active"));
  document.getElementById("view-" + name).classList.add("active");
  document.querySelector('.tab[data-view="' + name + '"]').classList.add("active");
  if (name === "scale") renderScale(); // redraw so bars animate in
}


// ---------- 10. Start the app ----------

function renderAll() {
  renderFeed();
  renderScale();
}

function init() {
  // Fill dropdowns
  fillSelect(document.getElementById("gram-category"), CATEGORIES);
  fillSelect(document.getElementById("gram-hood"), HOODS);
  fillSelect(document.getElementById("filter-category"), CATEGORIES, "All categories");

  // Hook up events
  document.getElementById("gram-form").addEventListener("submit", handleSubmit);
  document.getElementById("gram-text").addEventListener("input", updateCharCount);
  document.getElementById("search").addEventListener("input", renderFeed);
  document.getElementById("filter-category").addEventListener("change", renderFeed);
  document.getElementById("sort").addEventListener("change", renderFeed);
  document.querySelectorAll(".tab").forEach((tab) =>
    tab.addEventListener("click", () => showView(tab.dataset.view))
  );
  document.getElementById("reset-btn").addEventListener("click", () => {
    if (!confirm("Erase all posts and votes and go back to the demo data?")) return;
    localStorage.removeItem(STORAGE_KEY);
    localStorage.removeItem(VOTES_KEY);
    grams = loadGrams();
    myVotes = [];
    renderAll();
    showView("feed");
  });

  renderGuide();
  renderAll();
}

init();
