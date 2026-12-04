# One Thing 🚀

**Pick one thing to hand off to AI. Launch it. Watch the hours come back.**

One Thing is a small, static web experience for AI upskilling:

1. **Interview** (in any AI chat): a short guided prompt picks *one thing to hand off*, *one thing to do with AI*, and *one thing only you can do*. It then asks 4 quick questions and returns a handoff prompt plus an `LC1|…` launch code. See [`docs/interview-prompt.md`](docs/interview-prompt.md).
2. **Launchpad** (`index.html`): paste the code and watch the launch sequence: pre-flight checks, a 3-2-1 countdown, liftoff and a warp jump. The mission card then shows minutes saved per handoff and hours returned per year, with a cadence toggle and a copy-ready handoff prompt.
3. **Galaxy** (`galaxy.html`): people who opt in add a rocket to a shared solar system. Each rocket orbits a sun that grows with the total hours returned. Orbits are grouped by type of work, and hovering over a rocket shows what was handed off.

## Files

| Path | What it is |
|---|---|
| `index.html` | Launchpad: decodes the code, runs the launch, offers an opt-in "Join the galaxy" |
| `galaxy.html` | Shared solar system of handed-off tasks |
| `assets/config.js` | **The only file you edit.** Holds the two flow URLs |
| `assets/store.js` | Data layer: shared mode (Power Automate + SharePoint) or local mode (this browser) |
| `docs/interview-prompt.md` | The 4-question interview prompt and the LC1 schema |
| `docs/SETUP-sharepoint.md` | Step by step: SharePoint list + 2 Power Automate flows |
| `.nojekyll` | Tells GitHub Pages to serve files as they are |

## Deploy to GitHub Pages

```bash
# from the unzipped folder
git init && git add . && git commit -m "One Thing: launchpad + galaxy"
git branch -M main
git remote add origin https://github.com/aiskillsnav/OneThing.git
git push -u origin main        # add --force only if you mean to replace what's there
```
Then go to **Settings → Pages → Deploy from branch → main / root**.

## Modes

- **Local mode (default):** with no URLs in `config.js`, launches are saved only in the visitor's browser, alongside demo rockets. Good for demos and testing.
- **Shared mode:** paste the two flow URLs into `config.js`. Every opted-in launch is saved to a SharePoint list, and the galaxy refreshes every 30 seconds.

## Privacy by design

The launch code is decoded **in the browser** and is never uploaded. If a visitor opts in, only these fields are shared: **short title (60 characters max), category, optional first name, minutes saved, cadence and hours/year**. Context, inputs and the full prompt never leave the page. Titles are displayed as plain text, so code in a title won't run.

## Time math

`hours/year = (minutesManual − minutesWithAI) × timesPerYear ÷ 60`, and workdays = hours ÷ 8.
For example, a 90-min task done in 20 min with AI, weekly (48×), returns **56 hrs ≈ 7 workdays a year**.
