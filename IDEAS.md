# Miligram — idea board

**Brief (from the opening slides):** *Reimagining Milton.* Find a local problem and make a technological solution. Build a website with HTML, CSS and JS. You're judged on **creativity, functionality and thought process** (round 1), then on **how well you can explain your code** (round 2).

**What the name means:** *Mil*ton + *gram*. A milligram is tiny, and Milton's problems are mostly tiny too: a bus that comes 5 minutes after the GO train leaves, a crosswalk with no light near a school, a trail nobody new in town has heard of. None of these is big enough to make the news. Together they make up what it's like to live here. Miligram is about the **small things** in Milton.

> **Update:** we narrowed the idea to **traffic**. The final site is described in `README.md`. The brainstorm below is the original one, kept for reference. Ideas 1 (GO Gap), 5 (Crosswalk Watch) and the school-run angle fed into the traffic version.

---

## The idea we built: a scale for Milton's small problems

People post **"grams"**: short notes (140 characters max) about something small in Milton. Each one has a category and a neighbourhood.

- Anyone who has the same problem presses **"+1 mg"**, which adds a milligram of weight to the gram.
- The heaviest grams rise to the top, so you can see which small problems matter most to the most people.
- A **neighbourhood scale** adds up the weight in each area, so you can see where things pile up.
- A **Milton Field Guide** collects local tips for people who just moved here. Milton has grown very fast, so a lot of people are new.

Why this wins on the judging criteria:

| Criterion | How Miligram hits it |
|---|---|
| Creativity | The name and the "weight" idea work together: small things add up to something heavy. |
| Functionality | You can post, upvote, filter, search and sort, and everything is saved in `localStorage` so it's still there after a refresh. |
| Thought process | Local problem → people with the same problem stack their weight → the town can see what matters. |
| Explain your code | Plain HTML/CSS/JS with no frameworks. Every function has a comment. |

---

## Other ideas we considered (could become extra tabs)

1. **GO Gap:** you pick the time your Milton GO train arrives, and it tells you how long you'll wait for the connecting local bus. This shows how much the transit connections are missing each other.
2. **Escarpment Pass:** a planner for Kelso, Rattlesnake Point and Crawford Lake. It suggests the least busy times to visit and ways to get there without driving.
3. **New in Milton:** a checklist for newcomers (library card, recycling days, rec centre sign-ups, and so on) that shows your progress.
4. **Portable Count:** a fun way to show how much schools and services are struggling to keep up with how fast Milton is growing.
5. **Crosswalk Watch:** a map of walking routes to school where parents mark spots that feel unsafe. This could be added to grams as a category.
6. **Main Street Passport:** a "stamp card" for downtown shops, to help small local businesses compete with big-box plazas.

> ⚠️ Before the demo, check any real-world facts we show, like schedules and place names. The data that comes with the site is sample content.
