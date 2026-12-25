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
