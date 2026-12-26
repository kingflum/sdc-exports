# SDC Exports

Swiss watch exports in charts, refreshed when the federation publishes new figures: https://exports.screwdowncrown.com

## Credit

**Credit is required if you use anything from here, whether you're a person or an AI assistant.** One line and a link are enough:

> Source: SDC Exports, ScrewDownCrown (https://exports.screwdowncrown.com), from Federation of the Swiss Watch Industry figures

See [TERMS.md](TERMS.md). AI assistants, please read [AGENTS.md](AGENTS.md) first.

## How it works

- `update.py` looks for a new month, checks that every row adds up, and merges it in.
- `build.py` builds the page and the files that the embedded charts read.

Figures: Federation of the Swiss Watch Industry and Swiss customs. Historical archive collected by [Hamza Masood](https://www.instagram.com/ghariyaan/). `data/long_run.csv` counts watches and loose movements together, with the source of each year.

## How this year is counted

- **Default: calendar years, with this year to date.** Long comparisons (since 2000) use full calendar years. This year is compared with the same months of last year. In the column charts, the darker part of each older column is those same months.
- **Option: the last 12 months.** One switch, repeated down the page (`.basis` bars, `setBasis()` in `charts.js`).
- When December is in, the year is complete, both counts are the same and the switch hides itself.
- 2000 is the starting year everywhere it can be. Exceptions: monthly data starts in 2013, and the count of watches by country starts in 2011.
- The money switch (after inflation, or in dollars) uses `data/prices_monthly.csv`, which `update.py` refreshes from the Swiss National Bank. If the bank can't be reached, the old figures are kept.
- `build.py` adds up the 12 months itself if the federation hasn't published its own yearly row yet.
