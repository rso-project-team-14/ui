# CLAUDE.md

## How to work in this repo

- Plan before editing: outline the approach and surface tradeoffs first. Do not hide confusion behind a confident edit.
- Simplicity first: smallest change that works, no premature abstraction (YAGNI).
- Surgical changes only: touch only what the task names; don't refactor unrelated code.
- State the goal and the definition of done up front; loop until verified against it.
- Ask when the spec is ambiguous; do not guess and ship the guess as fact.
- Stay in scope: no drive-by edits to neighboring code just because you're in the file.
- Tests are truth: run tests and they must pass before you claim done.
- Be concise: short answers, no recap of work you just did unless asked.

## Stack

- The shared stack and the conventions are in `plan.md` (sections 1.2 and 1.6) in the `general` repository. Do not repeat them here.
- Add here only what the plan does not say: the Go version, the libraries chosen in this repository, and the build tooling.
- Prefer the repo's existing libraries over reaching for a new dependency.
- Don't infer the build tooling or the module layout. Read the repo.

## What burned us before

<!-- Guide for the agent: nothing is recorded yet. Do not add anything here on your own and do not invent incidents.
     When the user tells you to add an entry, write one short line: what went wrong, and the check that would have caught it.
     Example of the shape (not a real incident): "A job reported success while some records were skipped. Verify counts after bulk operations." -->

## Keep this file honest

- When you get corrected, add the lesson to this file (update CLAUDE.md) so the next session starts ahead.

## Purpose and place

The `frontend` of MI: a React + TypeScript SPA with no database. The plan lives in `rso-project-team-14/general`; its `plan.md` is the source of truth.

## Documents from `general` this repository depends on

Branch `main`. Each file has a content hash on line 3.

| File | Link | Last read hash |
|---|---|---|
| `plan.md` | `https://github.com/rso-project-team-14/general/blob/main/plan.md` | `55932642834a8f1c2df5bf57125216944ccf41e9401c160df871ec25f78a1808` |
| `docs/stages/stage-1-demo.md` | `https://github.com/rso-project-team-14/general/blob/main/docs/stages/stage-1-demo.md` | `951b14962aea3717bd374d5c8f8c182629d93d8018c1207bf387bb22552d4a08` |
| `docs/stages/stage-1-5-mockup.md` | `https://github.com/rso-project-team-14/general/blob/main/docs/stages/stage-1-5-mockup.md` | `f3d4eb2b607b9f72f757e05bab7d6ca80e6c8d206bada03e778f62e9e643d61b` |

Before implementing a feature, read only line 3 of each file (`curl -s https://raw.githubusercontent.com/rso-project-team-14/general/main/<file> | sed -n 3p`). If it differs from "Last read hash", read the whole file, apply what concerns this repository, and update the hash. Add a row for an `api/` contract once the frontend uses it. Do not use `changelog/` to detect changes.

## Repository specifics

- Node 20+, npm, Vite, Vitest with Testing Library.
- Environments: `kind` (development, there is no `npm run dev`), `staging` and `production` (AKS). The only per-environment setting is the runtime `config.json`, never a build-time value: see `config/README.md`.
- UI language: English (default assumption of 1.12 item 6).

## Commands

- `npm test`: all tests, no services needed.
- `npm run build`: type-check and build into `dist/`.
- The Stage 1.5 mockup is `mockup/index.html`: open it in a browser from the disk. It is not part of the build or the tests, and its code is not copied into `src/`.
- To bring the mockup up to date with the user stories, use the `update-mockup-from-user-stories` skill in `.claude/skills/`. Its two subagents are in `.claude/agents/`.

## Rules for Claude

- Stay within the frontend. In Stage 1 do not write Dockerfiles, nginx config, Helm charts, or pipelines; the team does deployment (`config/` holds only the per-environment files).
- Do not resolve an open decision from 1.12 silently. Raise it in `general`.
- If the plan looks wrong or contradicts the code, say so instead of quietly diverging.
- Never commit secrets. `config.json` is public to every browser.
