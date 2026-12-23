# Issue tracker: Local Markdown

Issues for this repo live as markdown files in `.scratch/`. Specs live with the game they describe.

## Conventions

- One feature per directory: `.scratch/<feature-slug>/`
- The spec is `<game>/SPEC.md` (for example `apricot-blossom/SPEC.md`). Each ticket's `**Spec:**` line points to it
- Implementation issues are one file per ticket at `.scratch/<feature-slug>/issues/<NN>-<slug>.md`, numbered from `01`, never a single combined tickets file
- State is recorded on the `**Status:**` line near the top of each issue file: `ready-for-agent`, `claimed` or `resolved`
- Blocking is recorded on the `**Blocked by:**` line. A ticket is unblocked when every ticket it lists is `resolved`
- Comments and conversation history append to the bottom of the file under a `## Comments` heading

## When a skill says "publish to the issue tracker"

Create a new file under `.scratch/<feature-slug>/issues/` (creating the directory if needed). A new spec goes in its game's folder instead.

## When a skill says "fetch the relevant ticket"

Read the file at the referenced path. The user will normally pass the path or the issue number directly.

## When a skill says to resolve or close a ticket

Tick each acceptance criterion that has been verified, then set `**Status:** resolved`. If a criterion is not met, leave it unticked and the ticket open, and say why under `## Comments`.

## Wayfinding operations

Used by `/wayfinder`. The **map** is a file with one **child** file per ticket.

- **Map**: `.scratch/<effort>/map.md` (the Notes / Decisions-so-far / Fog body).
- **Child ticket**: `.scratch/<effort>/issues/NN-<slug>.md`, numbered from `01`, with the question in the body. A `Type:` line records the ticket type (`research`/`prototype`/`grilling`/`task`); a `Status:` line records `claimed`/`resolved`.
- **Blocking**: a `Blocked by: NN, NN` line near the top. A ticket is unblocked when every file it lists is `resolved`.
- **Frontier**: scan `.scratch/<effort>/issues/` for files that are open, unblocked, and unclaimed; first by number wins.
- **Claim**: set `Status: claimed` and save before any work.
- **Resolve**: append the answer under an `## Answer` heading, set `Status: resolved`, then append a context pointer (gist + link) to the map's Decisions-so-far in `map.md`.
