# cubr-cli

A Rubik's cube timer for the terminal. It prints a random scramble, times your solve, and keeps a list of your times for the session.

## Status

Unfinished prototype. The app code dates from 2020; the tooling around it was brought up to date in December 2026 without changing what it does. It's an app you run from a clone, not a package published to npm.

## Requirements

Node 22.13 or newer (ESLint 10 needs 22.13). The repo's `.nvmrc` pins Node 24. CI runs 22, 24 and 26, the three LTS lines as of 2026-12-10.

## Install and run

```sh
git clone https://github.com/0xHarrington/cubr-cli.git
cd cubr-cli
npm install
npm start
```

`npm start` builds the JSX into `dist/` and then runs the timer.

## What you see

```
+------------------------------------------------------+
| scramble                                             |
+--------+----------------------------------+----------+
| times  | Timer                            |
|        |                                  |
|        +----------------------------------+
|        |
+--------+
```

Three bordered boxes: the scramble across the top, your recorded times down the left, and the Timer box to its right.

## Controls

| Key              | Action                      |
| ---------------- | --------------------------- |
| Space            | Start a solve, then stop it |
| `q`, Esc, Ctrl-C | Quit                        |

Pressing Space to start a solve shows a random 25-move scramble in the top box. The moves use the face letters U R F B L D, each with an optional `2` or `'`, and the same face never comes up twice in a row. Pressing Space again stops the clock, shows the elapsed time in seconds to two decimals (for example `2.01`) in the Timer box, and adds it to the list.

Times live in memory only. Nothing is saved between runs.

## Scripts

| Script                 | What it does                                               |
| ---------------------- | ---------------------------------------------------------- |
| `npm start`            | Builds, then runs the timer                                |
| `npm run demo`         | Builds, then runs the react-blessed example dashboard      |
| `npm run build`        | Compiles `src/` into `dist/` with esbuild                  |
| `npm test`             | Builds, then runs the suites in `test/` with `node --test` |
| `npm run lint`         | Runs ESLint                                                |
| `npm run format`       | Rewrites files with Prettier                               |
| `npm run format:check` | Checks formatting with Prettier without changing files     |

The demo dashboard is left over from the project's early scaffolding.

## Project layout

```
src/timer.jsx        entry point
src/timer-app.jsx    components and startTimer
src/scramble.js      scramble generator
src/dashboard.jsx    the demo dashboard
test/                node:test suites
dist/                build output (git-ignored)
.github/             CI workflow and Dependabot config
```

CI runs lint, a format check, the build, the tests, and `npm audit --audit-level=high`.

## Known issues

These are left as they are, because the last pass was meant to change tooling and not behaviour.

- While a solve is running, the Timer box shows a debug JSON dump of its props instead of a running clock. The elapsed time only appears after you stop.
- The scramble box is labelled "Times", the same as the list.
- The scramble is generated when the solve starts, so you can't apply it before the clock is running.
- Stopping a solve before the first 10 ms tick records the number `0`, and the list widget throws an error when it tries to render it. Nobody presses Space that fast by hand; the tests found it.

## Stack

The UI is built with `blessed` 0.1.81 for terminal widgets, `react` 17.0.2, and `react-blessed` 0.7.2 as the React renderer for blessed. `esbuild` compiles the JSX. `blessed` and `react-blessed` are no longer maintained (the last `react-blessed` release was in 2022), and `react-blessed` only supports React 17. `npm audit` reported 0 vulnerabilities on 2026-12-10, so this is a maintenance risk and not a known security problem. Moving to a maintained renderer such as Ink would mean rewriting the UI.

## Background

The project started from this tutorial: [a SitePoint tutorial on building a command-line interface with Node.js](https://www.sitepoint.com/javascript-command-line-interface-cli-node-js/).

## License

ISC, as declared in `package.json`. The repo has no separate LICENSE file.
