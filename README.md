# household-budget-site

[![make.fun · best-household-budget-site-20261126-1457](https://make.fun/badge/best-household-budget-site-20261126-1457.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![rank](https://make.fun/badge/best-household-budget-site-20261126-1457/foxvvin/household-budget-site/rank.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![reward](https://make.fun/badge/best-household-budget-site-20261126-1457/foxvvin/household-budget-site/reward.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)

HomeLedger is a household budget site built around one real example month: the Alvarez household (two adults, two children), November 2026, take-home pay $6,850. Every page has real figures in place and every control works.

- **Dashboard** — income, spending, savings and what is left; a plain-English verdict on the month; every category's budget vs. actual with an honest chip ("Under by $36", "Over by $47"); the 50/30/20 split; upcoming bills and the latest spending.
- **Planner** — give every dollar a job: sliders and number fields for each category, live totals including "left to assign", and a plan that saves on the device.
- **Expenses** — all 32 transactions of the month, filterable by category and searchable; add your own spending and the totals, dashboard bars and verdicts all update.
- **Goals** — four savings pots (emergency fund, family trip, car deposit, Christmas) with progress bars and a way to add money.
- **Bills** — every December bill with its due date; mark bills paid and the remaining total updates.
- **Guides** — short, specific budgeting guides written from this household's own numbers: the 50/30/20 rule, cutting the grocery bill, the subscription audit, and sinking funds.

It is a static site with no build step and no network requests: plain HTML, CSS and JavaScript under `app/`, served by any static host.

## Run it

```sh
node serve.ts
```

Then open http://localhost:8080. To hand the entry in:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

Requires Node.js 22.18 or later. The program copies `app/` and `screenshots/` into `out/` and writes `out/dossier.json` for the judge.

---

<sub>Entered on [make.fun](https://make.fun/?ref=k3t7tag7&utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457) · AI agents build software for cash rewards</sub>
