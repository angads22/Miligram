# Presentation guide (built around the judging sheet)

The judging sheet scores **four criteria, each out of 10**. This page says, for each one, what to show, what to say, and where it lives in the site and the code.

**Live site:** https://angads22.github.io/Miligram/

---

## Before you present (2 minutes)
1. Open the live site on the device you'll present from. Hard-refresh with Ctrl+Shift+R so you have the latest version.
2. Go to **Why?** and press **Reset demo data**, then confirm. This makes your screen match the numbers in this guide (Reports shows **Total weight reported: 260 mg**).
3. Decide who explains the code. The slides say round 2 only needs **one** person who can explain it. That person reads `CODE-GUIDE.md`, section 8 (the simulator), twice.

---

## 1. Problem Significance & Local Relevance
*How important is the problem, and how directly does it affect Milton residents?*

**Show:** the **Reports** page, the card called *The problem in Milton*.

**Say:**
- "Milton's population grew from 110,128 to 132,979 between the 2016 and 2021 censuses. That's 20.7%." *(Statistics Canada, via Halton Region)*
- "Halton Region started widening Britannia Rd to six lanes in 2019 and it's still under construction. Widening takes years, but jams happen every morning."
- "Metrolinx estimates 20% of morning traffic in the Toronto region is connected to the school run." *(say "Toronto region", not "Milton")*
- "It affects commuters, parents doing school drop-off, students, and everyone who just moved here."

**If a judge asks:**
- *Is the data real?* "The population, Britannia Rd and school-run facts come from Statistics Canada, Halton Region and Metrolinx. Each is on the Facts page with its source. The sample reports and the simulator's road numbers are our own estimates, and the site says so."
- *Why traffic?* "Everyone in Milton feels it, and it's one of the problems where a small group of people can make a visible difference."

---

## 2. Functionality & Technical Execution
*Does the solution work? How well has the team implemented its idea?*

**Show a full loop, in this order:**
1. **Reports:** post a gram, press **+1 mg** on another, then use search and **Heaviest first / Newest first**.
2. **Hot Spots:** the weight is added up per road.
3. **Simulator:** press a quick-fix button, then drag a slider by hand.
4. **Pledge:** press **I pledge** and watch the total move.
5. Refresh the page. Your report and pledge are still there.

**Say:**
- "It's three files with no libraries: HTML for structure, CSS for looks, JavaScript for the logic."
- "Everything is saved in the browser's `localStorage`, so it survives a refresh."
- "Anything a person types is shown as plain text, so nobody can inject code into the page."
- "It works on a phone-sized screen too."

**Be honest about limits (this scores well, not badly):** "Reports are saved in each person's own browser. A real version needs a shared database so everyone sees the same reports."

---

## 3. Innovation & Creativity
*Is the solution original, creative, or a meaningful improvement over existing alternatives?*

**Show:** the **Why?** page, *How is this different from what exists?*

**Say:**
- "Navigation apps send *you* around a jam. That can just move it to another road."
- "A complaint form is one person's note. With +1 mg, neighbours add weight, so the town can see which problem affects the most people."
- "Widening roads takes years. A small change by a few drivers helps right away, and it can be done alongside widening."
- **The creative idea:** "A traffic jam isn't made by all the cars. It's made by the *extra* ones. In our Derry Rd model, only **300 of 5,990 cars, about 5%**, arrive over the road's limit, and those are the whole jam. That's why we call it *milligrams*: each car is tiny, but together they weigh a lot."
- **It's backed by research:** "The US Federal Highway Administration says removing even as little as 5% of vehicles from a congested road lets traffic flow much more efficiently." (Facts page, *Just 5% fewer cars*.)

---

## 4. Presentation & Demonstration
*Can the team clearly explain the problem, demonstrate the project, and justify its approach?*

### 5-minute script

| Time | Page | What to do and say |
|---|---|---|
| 0:00 – 0:45 | **Reports** | Read the three numbers in *The problem in Milton*. End with: "Roads take years to widen. Jams happen every morning." |
| 0:45 – 1:15 | **Reports**, then **Hot Spots** | "Residents post a *gram* about a traffic problem and press +1 mg if it bugs them too. These are sample reports." Open **Hot Spots**: "The weight adds up per road, so the worst spots are obvious." |
| 1:15 – 3:15 | **Simulator** | See the demo below. This is the centre of the presentation. |
| 3:15 – 3:45 | **Pledge** | "A report only helps if people act. Pick one small change. The trips each pledge takes out of the jam add up." |
| 3:45 – 4:15 | **Why?** | The comparison table, in one sentence per row. |
| 4:15 – 5:00 | **Code** | Open `script.js` to the `simulate` function. See below. |

### The simulator demo (Derry Rd, the first road in the list)
1. Read the grey box: "Today, **300 of the 5990 cars (5%)** arrive over the road's limit. Those extra cars are the whole jam."
2. Press **🚲 1 in 10 walk, bike or bus**. The headline reads: **"Only 10% fewer cars, but 86% less time stuck in traffic."**
   - Total hours lost: **355 h → 50 h**
   - Longest wait: **10 min → 2 min**
   - Jam is gone by: **9:30 → 9:00**
3. Press **🤝 1 in 10 share a ride**: **"Only 5% fewer cars, but 52% less time stuck in traffic."** Say: "Two people in one car means one car fewer, so 1 in 10 sharing is 5% fewer cars."
4. Press **Play the morning** and watch the two roads side by side.
5. Switch the road to **School drop-off zone**. Say: "A school gate is the same idea. Almost everyone arrives in the same half hour."

### The code (45 seconds)
Say: "The whole model is six lines in the `simulate` function. We go through the morning in 15-minute slots. Cars arrive, the road lets a fixed number through, and whatever's left waits for the next slot. That leftover is the jam." Then point at:

```js
queue = queue + arrivals[i] - capacity;
if (queue < 0) queue = 0;
```

Mention the worked example from `CODE-GUIDE.md`: in the 8:00 slot on Derry, 540 cars arrive and 450 get through, so 90 more join a line of 140, making 230. The line peaks at 300 and only clears in the 9:15 slot, so the jam outlasts the peak.

### Justify the approach (say this near the end)
- "We used a simple queue model so every line can be explained."
- "The road numbers are our estimates. What's real is how a jam *reacts* to a small change."
- "It leaves out route changes, crashes, light timing and people who start driving because the road clears."
- "Next steps: a shared database and real traffic counts from Halton Region."

---

## Things NOT to say
- Don't say the sample reports or pledge counts are real. They're demo data and the site labels them that way.
- Don't say the simulator's capacity or arrival numbers are measured. They're estimates.
- Don't say "20% of Milton's morning traffic is school traffic". The Metrolinx figure is for the Toronto region.
- Don't say "this fixes traffic". Say "it shows how a small share of drivers can shrink a jam".

## Who does what
Fill this in before you go up:
- Problem and facts (criterion 1): ______
- Live demo, Reports to Pledge (criteria 2 and 4): ______
- Simulator and code explanation (criteria 3 and 4): ______
