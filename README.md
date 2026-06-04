# SEvO 5-in-30 Sprint

An internal client-acquisition playbook for SEvO (Search Everywhere Optimization), a Growth Radical practice. A single-operator plan to sign five paying clients in thirty days.

This is its own standalone repo, separate from the sevo.digital website.

## What it is

One interactive HTML page (`index.html`) covering the full sprint:

1. The goal and the bet
2. The pipeline math (funnel, burn-up, source mix)
3. Who you target (service businesses + white-label agencies)
4. The free Visibility Teardown (the unfair advantage)
5. The offer ladder and pricing posture
6. The four channels
7. The 30-day plan, week by week, with checkable steps that persist
8. The daily operating rhythm
9. Scripts and templates with copy buttons
10. Pipeline and tracking
11. Adjustment levers if you fall behind

## Features

- Reuses the SEvO design system (`assets/css/sevo.css`) for visual consistency with the website.
- Charts (vendored Chart.js): funnel burn-up, source mix, daily activity targets, time blocks.
- Checklists persist in your browser via `localStorage`.
- Copy-to-clipboard on every script. "Save as PDF" via the browser print dialog (print stylesheet included).
- `noindex` and no build step. Works as a static file or on any static host.

## Notes

- It is an internal operating document. Every page carries a `noindex` tag, so search engines will not list it. It is deployed as a **public** GitHub Pages site, which means anyone with the link can read it even though it stays out of search results. To keep it fully private instead, make the repo private (note: the live Pages URL stops working on the GitHub Free plan).
- Numbers in the funnel and charts are a planning model, labelled as such. Tune them to your real conversion rates from week one.
- No client names anywhere.

## Local preview

```
npx serve .
```
