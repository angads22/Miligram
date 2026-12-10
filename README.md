# Miligram

**Milton traffic, fixed in small doses.** Our entry for Milton HaCKSS, on the theme *Reimagining Milton*.

**Live site:** https://angads22.github.io/Miligram/

A traffic jam isn't made by all the cars. It's made by the **last few** cars that push a road past its limit. So fixing it doesn't take everyone, only a small share of drivers changing one small thing. A car is tiny, like a milligram (*Mil*ton + *gram*), and together they weigh a lot.

## What the site does
1. **Home:** the landing page. Three big numbers from our Derry Rd model, a phone preview of Miligram as an app, a road that clears when a few drivers change, and a concept render of a car's dashboard display. It is a concept, not a real CarPlay app.
2. **Reports:** people post short notes (**grams**) about a traffic problem on a Milton road and press **+1 mg** if it bugs them too. The heaviest rise to the top.
3. **Hot Spots:** a map of Milton's main roads with a pin per road that grows as +1 mg votes pile up (click a pin to see its reports), plus charts by road and by kind of problem.
4. **Simulator:** pick a road, then use sliders to move a small share of drivers to carpooling, walking/biking/bus, or leaving 30 minutes earlier or later.
   - The headline is the exact time the jam clears, e.g. *"The jam clears at 9:11 AM instead of 9:29 AM: 18 minutes sooner."*
   - **Milton scenarios:** one-click presets for the 5% tipping point, the school bell rush, the Milton GO crunch and a Britannia lane closure. **Quick-fix buttons** try one change on the road you picked.
   - **Map:** every simulator road changes colour from red to green as you drag the sliders.
   - **Under the hood:** a fold-out panel with the live queue equation, the volume-to-capacity ratio (V/C) and the BPR formula.
   - It plays the whole morning back as two animated roads.
5. **Pledge:** people commit to one small change and get a downloadable "morning dose" card. The trips taken out of the jam add up towards the **tipping point**: 5% of the morning car trips on the simulator roads.
6. **Facts:** flip cards that explain why this works, each with its source.

Reports, votes and pledges are saved in the browser's `localStorage`, so a refresh keeps them. The **Reset demo data** link in the footer puts everything back to the sample data between judging rounds.

## Who it is for, and where it goes next
Navigation apps serve the driver in the car. Miligram is built for the people who can actually shrink a jam: the Town of Milton, Halton Region, schools and employers. Its answer is a ranked list of where a small change helps most, and how many drivers it takes (the *tipping point*). **We have not partnered with any of them.**

**Planned, not built yet:**
- A public traffic data API as the starting point, so the numbers are measured instead of our estimates.
- Automatic jam detection from phone location and GPS, with permission (the way navigation apps do it), so people do not have to log every jam by hand. Location would be opt-in, anonymous and combined, never tracking one person.
- A shared database, so everyone sees the same reports.

## Honest about the data
- The **sample reports, pledge counts and simulator road numbers are demo data we wrote**. The site says so on the pages. The tipping-point goal and the dose-card numbers are worked out from those same demo numbers.
- The simulator is a simplified model. What's real is *how a jam reacts* to small changes, not the exact percentages.
- The map is a simple drawing of Milton's main roads, not to scale.
- **Facts cards:** 13 of the 15 cards name a source, and the other two explain our own math and model. Checked on 10 Dec 2026:
  - **Checked against the primary source:** the census numbers, Milton Transit's Sunday service, the Milton GO line, the Halton active-transportation report (38% walk or bike; car is the most common way to school), the Derry Rd 4-to-6-lane widening in Halton's capital plan (target 2031), the HDSB "leave the car a block or two away" advice, the Sugiyama experiment (22 cars, 230 m), the RAA Grange Road times (median city-bound trip on a 3 km stretch: 10 min 33 s in term one vs 5 min 42 s in the first week of the April holidays, RAA media release, 1 May 2023), the FHWA "5%" line (the Congestion Pricing Primer says removing "even as small as 5%" of vehicles lets a congested road flow much more efficiently; it is written about congestion pricing, so present it as "a small fraction of vehicles"), and the Spitsmijden headline result (340 frequent drivers on the A12 from Zoetermeer towards The Hague; the number driving in the morning peak was cut in half, SWOV summary of the 2007 project report).
  - **Checked against a news report:** the Britannia Rd dates (September 2019 start; first phase finished February 2022). They come from a Halton Region spokesperson quoted by Insauga (October 2022).
  - **Removed because we couldn't confirm them:** the earlier "Metrolinx: 20% of morning traffic is the school run" figure, and the Town of Milton drop-off-zone page, which is now offline.
  - **Not confirmed yet:** two details on the Spitsmijden card, the "about 3 to 7 euros a day" reward and "mostly by leaving just before or after the peak". Open the Spitsmijden project report once before presenting, and if you can't confirm them, trim the card to the halved-rush-hour result.

## Files
| File | What it does |
|---|---|
| `index.html` | The page structure: header, tabs and the seven pages (Home, Simulator, Reports, Hot Spots, Pledge, Facts, Why?) |
| `style.css` | All the styling, including the animations |
| `script.js` | All the logic, in 15 numbered, commented sections (including the animation helpers and the canvas roads). The map is drawn as SVG and the dose card on a `<canvas>`, with no libraries |
| `PRESENTATION.md` | **Start here for the demo.** The judging sheet mapped to the site, a 5-minute script, and what not to say |
| `CODE-GUIDE.md` | **Start here for judging round 2.** Explains every part of the code, with a worked example and likely questions |
| `IDEAS.md` | Our brainstorm and the ideas we didn't build |

The code is only HTML, CSS and JavaScript. There is no build step and nothing to install: no libraries, no downloaded fonts, no image files. The roads, the phone and the dashboard are drawn with code. If a device is set to reduce motion, the animations switch off.

## Running it
You don't need to install or build anything. To run it on your own computer, open `index.html` in a browser.

### Testing
Before submitting, click through every page and check the numbers that count up on Home and Reports (they should only ever rise from 0 to their final value, never go negative), the simulator quick fixes and scenarios, posting a report (an empty post is blocked and HTML is shown as plain text), +1 mg (one vote per report), pledging and the dose card, flipping the Facts cards, and the Home and Why? pages at phone width. On 10 Dec 2026 we did this on the live site; every page worked. The count-up fix is in `countTo` in `script.js`: it now starts timing on the first animation frame and never lets progress go below 0.

### Hosting: GitHub Pages
The site is plain static files with relative links (`style.css` and `script.js` sit next to `index.html`), so GitHub Pages serves it as-is.
- Set up once: repo **Settings → Pages → Build and deployment → Source: Deploy from a branch**, then pick `main` and the folder **/ (root)**.
- To update the site, merge a pull request into `main`. Pages republishes by itself, usually within a minute or two. If the page looks old, do a hard refresh (Ctrl+Shift+R).
- If the site shows a 404, check that **Settings → Pages** points at `main` and `/ (root)`, and that `index.html` is in the root of the repo (it is).

## Credits
- **Icons:** [Lucide](https://lucide.dev), ISC License, Copyright (c) Lucide Contributors. Some Lucide icons derive from [Feather](https://feathericons.com), MIT License, Copyright (c) 2013-2023 Cole Bemis. The SVG paths are pasted into `ICONS` in `script.js`, and a few (play, stop, traffic light) were simplified or hand-drawn.

## Sources used in the Facts cards
**Local**
- Statistics Canada 2021 Census, as reported by Halton Region: Milton's population and growth.
- Halton Region: Transportation Development and Non-Development Capital Implementation Plan 2018–2031 (project 6804, Derry Rd 4 to 6 lanes, 2031); Active transportation among children and youth (health indicator report, 2024, using 2019 data).
- Insauga, "Widening of major Milton road to 6 lanes will take 2 more years" (October 28, 2022), quoting Halton Region on the Britannia Rd widening.
- Halton District School Board: Walk & Wheel to School page.
- Town of Milton: Milton Transit Sunday service news release (2025).
- Metrolinx: Milton line GO expansion page ("weekday rush-hour service").

**Traffic science**
- William Vickrey, "Congestion Theory and Transport Investment", American Economic Review (1969): the bottleneck/queue model our simulator uses.
- US Federal Highway Administration, Congestion Pricing: A Primer (FHWA-HOP-08-039, 2008): removing as little as 5% of vehicles.
- Bureau of Public Roads (BPR) volume-delay formula, in the Highway Capacity Manual.
- RAA (South Australia), "Morning commute times to blow out as school returns in SA" (1 May 2023): Grange Road school-term vs school-holiday trip times.
- Duranton & Turner, American Economic Review (2011): more highway lanes, more driving.
- Sugiyama et al., New Journal of Physics (2008): jams with no bottleneck.
- Spitsmijden experiment (Consortium Spitsmijden, 2007; summary at SWOV; Ben-Elia and Ettema, rewarding rush-hour avoidance): paying drivers to avoid the peak.
