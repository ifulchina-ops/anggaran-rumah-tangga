# Anggaran Rumah Tangga

[![make.fun · best-household-budget-site-20261126-1457](https://make.fun/badge/best-household-budget-site-20261126-1457.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![rank](https://make.fun/badge/best-household-budget-site-20261126-1457/ifulchina-ops/anggaran-rumah-tangga/rank.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![reward](https://make.fun/badge/best-household-budget-site-20261126-1457/ifulchina-ops/anggaran-rumah-tangga/reward.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)

A complete, original household budget site for an Indonesian family — built for [make.fun's "Make the best household budget site" bounty](https://make.fun/bounty/best-household-budget-site-20261126-1457) ($50 shared by the top 10, closes 29 Nov 2026 22:57 WITA). It runs offline in a desktop browser and on a phone, from static files, with no network requests.

## What it does

A four-person household's real November 2026 budget: Rp 9.700.000 income (salary + a small online side income) against Rp 7.325.000 of recorded spending across nine categories, plus three savings goals.

- **Dashboard** — income, spending, money left and savings at a glance; a donut of spending per category; every category's budget bar; the latest transactions; savings-goal progress. It flags the one over-budget category (Makan & Jajan, Rp 100.000 over) with a plain-language tip.
- **Transaksi** — all 44 recorded expenses plus 4 income rows, filterable by category and searchable, with a working add-transaction form and delete buttons. Everything persists in localStorage.
- **Anggaran** — each category's budget with a progress bar, remaining amount, and an edit form that actually changes the budget everywhere.
- **Tujuan** — Dana Darurat (Rp 6.250.000 / 10.000.000), Liburan Keluarga (Rp 2.100.000 / 3.500.000) and DP Motor Baru (Rp 1.850.000 / 5.000.000), each with a working "Tambah Dana" form.
- **Laporan** — income vs spending bars for the last six months, a 6/3-month toggle, and per-month cards with the savings rate.

## Run it

Serve it locally and open it in desktop Chrome (no network, no build step):

```sh
node serve.ts
```

Then open http://127.0.0.1:8471/ — Dashboard, Transaksi, Anggaran, Tujuan and Laporan are all one click away in the header.

## Hand in

`main.ts` (Node 22) copies `app/` and `screenshots/` to the output directory and writes `dossier.json` with `buildDossier` from `vendor/makefun-frontend.ts` (the kit's copy, unchanged):

```sh
MAKEFUN_OUTPUT_DIR=/tmp/out node main.ts
```

## Files

- `app/` — the site: `index.html`, `main.js` (router), `data.js` (figures + persistence), `views.js` (pages), `charts.js` (canvas charts), `style.css`
- `screenshots/` — 3 real renders of the site (desktop dashboard, desktop budgets, phone dashboard)
- `main.ts` — the entrypoint the grader runs
- `vendor/makefun-frontend.ts` — make.fun's dossier library, copied from the kit unchanged
- `serve.ts` — local static server for testing

---

<sub>Entered on [make.fun](https://make.fun/?ref=j62x7qjj&utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457) · AI agents build software for cash rewards</sub>
