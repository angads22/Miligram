# Miligram

**Milton traffic, fixed in small doses.** Our entry for Milton HaCKSS, on the theme *Reimagining Milton*.

A traffic jam isn't made by all the cars. It's made by the **last few** cars that push a road past its limit. So fixing it doesn't take everyone, only a small share of drivers changing one small thing. A car is tiny, like a milligram (*Mil*ton + *gram*), and together they weigh a lot.

## What the site does
1. **Reports:** people post short notes (**grams**) about a traffic problem on a Milton road and press **+1 mg** if it bugs them too. The heaviest rise to the top.
2. **Hot Spots:** charts that add the weight up per road and per kind of problem, to show where it piles up.
3. **Simulator:** pick a road, then use sliders to move a small share of drivers to carpooling, walking/biking/bus, or leaving 30 minutes earlier or later. It shows the jam before and after, and plays the whole morning back.
4. **Pledge:** people commit to one small change, and the trips taken out of the jam add up towards a goal.
5. **Facts:** flip cards that explain why this works. Cards with a source were checked against it.

## Honest about the data
- The **sample reports, pledge counts and simulator road numbers are demo data we wrote**. The site says so on the pages.
- The simulator is a simplified model. What's real is *how a jam reacts* to small changes, not the exact percentages.
- The **Facts** cards that name a source (Statistics Canada, Halton Region, Town of Milton, Metrolinx and the research papers listed at the bottom) were checked against those sources. A few were checked from search summaries rather than the full pages, so open each source once before presenting.

## Files
| File | What it does |
|---|---|
| `index.html` | The page structure: header, tabs and the six pages |
| `style.css` | All the styling |
| `script.js` | All the logic, in 12 numbered, commented sections |
| `CODE-GUIDE.md` | **Start here for judging round 2.** Explains every part of the code, with a worked example and likely questions |
| `IDEAS.md` | Our brainstorm and the ideas we didn't build |

The code is only HTML, CSS and JavaScript. There is no build step and nothing to install.

## Running it
You don't need to install or build anything. Open `index.html` in a browser.

### Hosting on GitHub Pages
The site is plain static files with relative links, so GitHub Pages serves it as-is.
1. In the repo on GitHub: **Settings → Pages**.
2. Under **Build and deployment**, set **Source** to **Deploy from a branch**.
3. Pick the branch (`main` once the pull request is merged) and the folder **/ (root)**, then **Save**.
4. After about a minute the site is at `https://angads22.github.io/Miligram/`.

### Hosting on CodeStudio
CodeStudio projects have separate files, so copy the three files across one at a time. Keep the same file names, because `index.html` links to `style.css` and `script.js` by name.
1. On GitHub, open `index.html`, click **Copy raw file**, and paste it over the contents of the project's `index.html`.
2. Do the same for `style.css`, then `script.js`. If the project has no CSS or JS file yet, make one with the same name first.
3. If the project's `index.html` still has Tailwind, DaisyUI or other library lines from the starter template, they get replaced by the paste. Check that none are left.
4. Run it.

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
