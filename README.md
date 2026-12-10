# Miligram

**Milton traffic, fixed in small doses.** Our entry for Milton HaCKSS, on the theme *Reimagining Milton*.

A traffic jam isn't made by all the cars. It's made by the **last few** cars that push a road past its limit. So fixing it doesn't take everyone, only a small share of drivers changing one small thing. A car is tiny, like a milligram (*Mil*ton + *gram*), and together they weigh a lot.

## What the site does
1. **Home:** the landing page. Three big numbers from our Derry Rd model, a phone preview of Miligram as an app, a road that clears when a few drivers change, and a concept render of a car's dashboard display. It is a concept, not a real CarPlay app.
2. **Reports:** people post short notes (**grams**) about a traffic problem on a Milton road and press **+1 mg** if it bugs them too. The heaviest rise to the top.
3. **Hot Spots:** charts that add the weight up per road and per kind of problem, to show where it piles up.
4. **Simulator:** pick a road, then use sliders to move a small share of drivers to carpooling, walking/biking/bus, or leaving 30 minutes earlier or later. It shows the jam before and after, and plays the whole morning back as two animated roads.
5. **Pledge:** people commit to one small change, and the trips taken out of the jam add up towards a goal.
6. **Facts:** flip cards that explain why this works. Cards with a source were checked against it.

## Who it is for, and where it goes next
Navigation apps serve the driver in the car. Miligram is built for the people who can actually shrink a jam: the Town of Milton, Halton Region, schools and employers. Its answer is a ranked list of where a small change helps most, and how many drivers it takes (the *tipping point*). **We have not partnered with any of them.**

**Planned, not built yet:**
- A public traffic data API as the starting point, so the numbers are measured instead of our estimates.
- Automatic jam detection from phone location and GPS, with permission (the way navigation apps do it), so people do not have to log every jam by hand. Location would be opt-in, anonymous and combined, never tracking one person.
- A shared database, so everyone sees the same reports.

## Honest about the data
- The **sample reports, pledge counts and simulator road numbers are demo data we wrote**. The site says so on the pages.
- The simulator is a simplified model. What's real is *how a jam reacts* to small changes, not the exact percentages.
- The **Facts** cards that name a source (Statistics Canada, Halton Region, Town of Milton, Metrolinx and the research papers listed at the bottom) were checked against those sources. 13 of the 15 cards name a source, and the other two explain our own math and model. A few facts were checked from search summaries rather than the full pages, so open each source once before presenting.

## Files
| File | What it does |
|---|---|
| `index.html` | The page structure: header, tabs and the seven pages (Home, Simulator, Reports, Hot Spots, Pledge, Facts, Why?) |
| `style.css` | All the styling, including the animations |
| `script.js` | All the logic, in 15 numbered, commented sections (including the animation helpers and the canvas roads) |
| `PRESENTATION.md` | **Start here for the demo.** The judging sheet mapped to the site, a 5-minute script, and what not to say |
| `CODE-GUIDE.md` | **Start here for judging round 2.** Explains every part of the code, with a worked example and likely questions |
| `IDEAS.md` | Our brainstorm and the ideas we didn't build |

The code is only HTML, CSS and JavaScript. There is no build step and nothing to install: no libraries, no downloaded fonts, no image files. The roads, the phone and the dashboard are drawn with code. If a device is set to reduce motion, the animations switch off.

## Running it
**Live site:** https://angads22.github.io/Miligram/

You don't need to install or build anything. To run it on your own computer, open `index.html` in a browser.

### Hosting: GitHub Pages
The site is plain static files with relative links (`style.css` and `script.js` sit next to `index.html`), so GitHub Pages serves it as-is.
- Set up once: repo **Settings → Pages → Build and deployment → Source: Deploy from a branch**, then pick `main` and the folder **/ (root)**.
- To update the site, merge a pull request into `main`. Pages republishes by itself, usually within a minute or two. If the page looks old, do a hard refresh (Ctrl+Shift+R).
- If the site shows a 404, check that **Settings → Pages** points at `main` and `/ (root)`, and that `index.html` is in the root of the repo (it is).

## Sources used in the Facts cards
**Local**
- Statistics Canada 2021 Census, as reported by Halton Region: Milton's population and growth.
- Halton Region: Britannia Road Corridor Improvements and its capital plan (Derry Rd widening); Active transportation among children and youth (2019).
- Town of Milton: School traffic safety; Milton Transit Sunday service news release (2025).
- Metrolinx: Milton line GO expansion page; its estimate that 20% of morning traffic is connected to the school run.

**Traffic science**
- William Vickrey, "Congestion Theory and Transport Investment", American Economic Review (1969): the bottleneck/queue model our simulator uses.
- US Federal Highway Administration, Congestion Pricing Primer: removing as little as 5% of vehicles.
- Bureau of Public Roads (BPR) volume-delay formula, in the Highway Capacity Manual.
- RAA (South Australia), 2023: Grange Road school-term vs school-holiday trip times.
- Duranton & Turner, American Economic Review (2011): more highway lanes, more driving.
- Sugiyama et al., New Journal of Physics (2008): jams with no bottleneck.
- Spitsmijden experiment, Vrije Universiteit Amsterdam: paying drivers to avoid the peak.
