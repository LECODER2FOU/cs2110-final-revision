# CS 2110 · The final stretch

A visual revision studio for Cornell CS 2110, Fall 2026, **Lectures 22–27 only**.

**[Open the website](https://lecoder2fou.github.io/cs2110-final-revision/)**

## Study tools

- Six lecture pages: concise ideas, SVG labs, Java source excerpts, traps, complexities.
- BFS/DFS and Dijkstra players; Swing/MVC diagrams; EDT simulation.
- Lost-update timeline and synchronized bounded-buffer simulation.
- 36 practice questions with hidden answers and local mastery tracking.
- Printable one-page cheat sheet, light/dark themes, mobile layout.

No A6 implementation. This is an unofficial study aid, not a replacement for the course materials.

## Run locally

No installation or build step is needed. With Python 3 and Node.js 22+ available:

```sh
npm start         # http://localhost:4173
npm test          # algorithm and content checks
```

The files are served directly. Progress and theme settings stay in your browser's local storage; no account, backend, analytics, or API keys are used.

## Sources

[Course home](https://www.cs.cornell.edu/courses/cs2110/2026fa/), lecture pages/slides/source archives 22–27, Discussion 12 solutions, and Discussion 13 Synchronized Buffers. Each lecture links to its originals; the Sources page lists all references. Course Java excerpts retain attribution to their original archives. Adapted buffer code and pedagogical simulation graphs are labeled separately.

## Deploy

GitHub Pages: **Settings → Pages → Deploy from a branch → main → /(root)**. All asset URLs are relative and routes use hashes, so deployment under a repository subpath needs no configuration.

The `Checks` workflow runs the Node test suite and JavaScript syntax checks on pushes and pull requests.
