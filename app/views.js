// views.js — renders every page of the budget site.
//
// One job: turn the state into HTML and wire the controls. Pages: Dashboard,
// Transaksi, Anggaran, Tujuan, Laporan. Every control on every page does
// what it says: adding/deleting a transaction, editing a budget, adding to a
// savings goal, filtering, and switching the report period all update the
// state (persisted by data.js) and re-render immediately.

import {
  CATEGORIES, HISTORY, MONTH_LABEL, categoryOf, formatDate, formatIDR,
  formatShort, spentByCategory, totalExpense, totalIncome, totalSavedThisMonth,
} from "./data.js";
import { drawBars, drawDonut } from "./charts.js";

function esc(text) {
  return String(text)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function pct(spent, budget) {
  return budget > 0 ? Math.round((spent / budget) * 100) : 0;
}

function budgetBarHTML(spent, budget) {
  const p = pct(spent, budget);
  const over = spent > budget;
  const cls = over ? "bar over" : p >= 85 ? "bar warn" : "bar";
  return `<div class="progress"><div class="${cls}" style="width:${Math.min(p, 100)}%"></div></div>
    <p class="bar-note">${formatIDR(spent)} dari ${formatIDR(budget)} · ${p}%${over ? ` · <strong class="over-text">lebih ${formatIDR(spent - budget)}</strong>` : ""}</p>`;
}

function summaryCards(state) {
  const income = totalIncome(state);
  const expense = totalExpense(state);
  const saved = totalSavedThisMonth(state);
  const left = income - expense;
  return `<section class="cards" aria-label="Ringkasan bulan ini">
    <article class="card income"><span class="card-label">Pemasukan</span><strong>${formatIDR(income)}</strong><span class="card-sub">Gaji + jualan online</span></article>
    <article class="card expense"><span class="card-label">Pengeluaran</span><strong>${formatIDR(expense)}</strong><span class="card-sub">${state.expenses.length} transaksi tercatat</span></article>
    <article class="card left"><span class="card-label">Sisa Uang</span><strong>${formatIDR(left)}</strong><span class="card-sub">Untuk ditabung &amp; dana darurat</span></article>
    <article class="card saved"><span class="card-label">Ditabung Bulan Ini</span><strong>${formatIDR(saved)}</strong><span class="card-sub">Ke 3 tujuan tabungan</span></article>
  </section>`;
}

function insightLine(state, spent) {
  const over = CATEGORIES.filter((c) => spent[c.id] > state.budgets[c.id]);
  if (over.length > 0) {
    const c = over[0];
    return `<p class="insight warn">⚠️ <strong>${esc(c.name)}</strong> sudah melebihi anggaran ${formatIDR(spent[c.id] - state.budgets[c.id])}. Kurangi jajan dan masak di rumah minggu depan.</p>`;
  }
  return `<p class="insight ok">✅ Semua kategori masih dalam anggaran. Sisa uang bulan ini bisa ditambah ke Dana Darurat.</p>`;
}

export function renderDashboard(state) {
  const spent = spentByCategory(state);
  const expense = totalExpense(state);
  const recent = [...state.expenses].sort((a, b) => (a.date < b.date ? 1 : -1)).slice(0, 8);
  const slices = CATEGORIES.map((c) => ({ value: spent[c.id], color: c.color })).filter((s) => s.value > 0);
  const legend = CATEGORIES.map((c) => `<li><span class="dot" style="background:${c.color}"></span>${esc(c.name)}<strong>${formatShort(spent[c.id])}</strong></li>`).join("");
  const budgetRows = CATEGORIES.map((c) => `<li class="budget-row"><span class="budget-name">${c.icon} ${esc(c.name)}</span>${budgetBarHTML(spent[c.id], state.budgets[c.id])}</li>`).join("");
  const goalRows = state.goals.map((g) => `<li class="goal-row"><span>${esc(g.name)}</span><div class="progress"><div class="bar" style="width:${Math.round((g.saved / g.target) * 100)}%"></div></div><strong>${formatShort(g.saved)} / ${formatShort(g.target)}</strong></li>`).join("");
  const recentRows = recent.map((t) => `<tr><td>${formatDate(t.date)}</td><td>${esc(t.note)}</td><td>${esc(categoryOf(t.category).name)}</td><td class="amount">−${formatIDR(t.amount)}</td></tr>`).join("");

  return `<h1>Dashboard — ${MONTH_LABEL}</h1>
  ${summaryCards(state)}
  ${insightLine(state, spent)}
  <section class="grid-2">
    <article class="panel"><h2>Belanja per Kategori</h2><canvas id="donut" class="donut" width="320" height="220" aria-label="Diagram belanja per kategori"></canvas><ul class="legend">${legend}</ul></article>
    <article class="panel"><h2>Anggaran Bulan Ini</h2><ul class="budget-list">${budgetRows}</ul><p><a class="link" href="#/anggaran">Atur semua anggaran →</a></p></article>
  </section>
  <section class="grid-2">
    <article class="panel"><h2>Transaksi Terakhir</h2><table class="table"><thead><tr><th>Tanggal</th><th>Catatan</th><th>Kategori</th><th>Jumlah</th></tr></thead><tbody>${recentRows}</tbody></table><p><a class="link" href="#/transaksi">Lihat semua transaksi →</a></p></article>
    <article class="panel"><h2>Tujuan Tabungan</h2><ul class="goal-list">${goalRows}</ul><p><a class="link" href="#/tujuan">Kelola tujuan tabungan →</a></p></article>
  </section>`;
}

export function drawDashboardCharts(state) {
  const canvas = document.getElementById("donut");
  if (!canvas) return;
  const spent = spentByCategory(state);
  const slices = CATEGORIES.map((c) => ({ value: spent[c.id], color: c.color })).filter((s) => s.value > 0);
  drawDonut(canvas, slices, formatShort(totalExpense(state)));
}

export function renderTransactions(state, filter) {
  const rows = state.expenses
    .filter((t) => (filter.category === "semua" || t.category === filter.category)
      && (!filter.query || t.note.toLowerCase().includes(filter.query.toLowerCase())))
    .sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
  const total = rows.reduce((sum, t) => sum + t.amount, 0);
  const options = `<option value="semua">Semua kategori</option>` + CATEGORIES.map((c) => `<option value="${c.id}"${filter.category === c.id ? " selected" : ""}>${esc(c.name)}</option>`).join("");
  const formOptions = CATEGORIES.map((c) => `<option value="${c.id}">${esc(c.name)}</option>`).join("");
  const body = rows.map((t) => `<tr><td>${formatDate(t.date)}</td><td>${esc(t.note)}</td><td>${esc(categoryOf(t.category).name)}</td><td class="amount">−${formatIDR(t.amount)}</td><td><button class="btn-danger" data-delete="${t.id}" type="button">Hapus</button></td></tr>`).join("");
  return `<h1>Transaksi — ${MONTH_LABEL}</h1>
  <section class="panel"><h2>Tambah Pengeluaran</h2>
    <form id="add-form" class="form-grid">
      <label>Tanggal<input type="date" id="add-date" value="2026-11-26" required></label>
      <label>Kategori<select id="add-category">${formOptions}</select></label>
      <label>Catatan<input type="text" id="add-note" placeholder="cth. Pasar pagi" maxlength="80" required></label>
      <label>Jumlah (Rp)<input type="number" id="add-amount" min="1000" step="500" placeholder="50000" required></label>
      <button class="btn-primary" type="submit">Tambah Transaksi</button>
    </form>
    <p class="form-note" id="add-status" role="status"></p>
  </section>
  <section class="panel"><h2>Daftar Pengeluaran</h2>
    <div class="filters">
      <label>Kategori <select id="filter-category">${options}</select></label>
      <label>Cari <input type="search" id="filter-query" value="${esc(filter.query)}" placeholder="cth. pasar"></label>
    </div>
    <p class="list-meta">Menampilkan ${rows.length} dari ${state.expenses.length} transaksi · total ${formatIDR(total)}</p>
    <table class="table"><thead><tr><th>Tanggal</th><th>Catatan</th><th>Kategori</th><th>Jumlah</th><th></th></tr></thead><tbody>${body || `<tr><td colspan="5">Tidak ada transaksi yang cocok.</td></tr>`}</tbody></table>
  </section>`;
}

export function renderBudgets(state) {
  const spent = spentByCategory(state);
  const totalBudget = Object.values(state.budgets).reduce((a, b) => a + b, 0);
  const totalSpent = totalExpense(state);
  const rows = CATEGORIES.map((c) => `<article class="budget-card panel">
      <h2>${c.icon} ${esc(c.name)}</h2>
      ${budgetBarHTML(spent[c.id], state.budgets[c.id])}
      <p class="bar-note">Sisa anggaran: <strong>${formatIDR(Math.max(state.budgets[c.id] - spent[c.id], 0))}</strong></p>
      <form class="budget-form" data-budget="${c.id}">
        <label>Ubah anggaran (Rp) <input type="number" min="0" step="10000" value="${state.budgets[c.id]}" required></label>
        <button class="btn-primary" type="submit">Simpan</button>
      </form>
    </article>`).join("");
  return `<h1>Anggaran Bulanan</h1>
  <p class="intro">Setiap kategori punya batas belanja sendiri. Ubah anggarannya kapan saja — grafik dan dashboard ikut berubah.</p>
  <p class="insight">Total anggaran ${formatIDR(totalBudget)} · sudah terpakai ${formatIDR(totalSpent)} (${pct(totalSpent, totalBudget)}%) · sisa ${formatIDR(totalBudget - totalSpent)}.</p>
  <section class="grid-3">${rows}</section>`;
}

export function renderGoals(state) {
  const totalTarget = state.goals.reduce((a, g) => a + g.target, 0);
  const totalSaved = state.goals.reduce((a, g) => a + g.saved, 0);
  const cards = state.goals.map((g) => `<article class="panel goal-card">
      <h2>${esc(g.name)}</h2>
      <p class="goal-note">${esc(g.note)}</p>
      <div class="progress big"><div class="bar" style="width:${Math.min(Math.round((g.saved / g.target) * 100), 100)}%"></div></div>
      <p class="goal-numbers"><strong>${formatIDR(g.saved)}</strong> dari ${formatIDR(g.target)} · ${Math.round((g.saved / g.target) * 100)}%</p>
      <p class="bar-note">Ditambah bulan ini: ${formatIDR(g.addedThisMonth)} · kurang ${formatIDR(Math.max(g.target - g.saved, 0))} lagi</p>
      <form class="goal-form" data-goal="${g.id}">
        <label>Tambah dana (Rp) <input type="number" min="1000" step="1000" placeholder="100000" required></label>
        <button class="btn-primary" type="submit">Tambah Dana</button>
      </form>
    </article>`).join("");
  return `<h1>Tujuan Tabungan</h1>
  <p class="intro">Tiga tujuan keluarga. Total terkumpul ${formatIDR(totalSaved)} dari ${formatIDR(totalTarget)} (${Math.round((totalSaved / totalTarget) * 100)}%).</p>
  <section class="grid-3">${cards}</section>`;
}

export function renderReport(state, months) {
  const history = HISTORY.slice(0, 5).map((row) => ({ ...row }));
  history.push({ month: "Nov 2026", income: totalIncome(state), expense: totalExpense(state) });
  const rows = months === 3 ? history.slice(-3) : history;
  const avgExpense = Math.round(rows.reduce((a, r) => a + r.expense, 0) / rows.length);
  const best = rows.reduce((a, r) => (r.expense < a.expense ? r : a), rows[0]);
  const cards = rows.map((r) => `<article class="panel month-card"><h2>${r.month}</h2>
      <p>Pemasukan <strong>${formatIDR(r.income)}</strong></p>
      <p>Pengeluaran <strong>${formatIDR(r.expense)}</strong></p>
      <p>Ditabung <strong>${formatIDR(r.income - r.expense)}</strong> (${Math.round(((r.income - r.expense) / r.income) * 100)}%)</p>
    </article>`).join("");
  return `<h1>Laporan 6 Bulan Terakhir</h1>
  <p class="intro">Pemasukan hijau, pengeluaran oranye. November dihitung dari transaksi yang tercatat — tambah transaksi dan laporan ini ikut berubah.</p>
  <div class="period-toggle" role="group" aria-label="Periode laporan">
    <button type="button" data-period="6"${months === 6 ? ` class="active" aria-pressed="true"` : ""}>6 bulan</button>
    <button type="button" data-period="3"${months === 3 ? ` class="active" aria-pressed="true"` : ""}>3 bulan</button>
  </div>
  <section class="panel"><h2>Pemasukan vs Pengeluaran</h2>
    <canvas id="bars" class="bars" width="640" height="300" aria-label="Grafik pemasukan dan pengeluaran per bulan"></canvas>
    <p class="legend-line"><span class="dot" style="background:#2f9e6e"></span> Pemasukan &nbsp; <span class="dot" style="background:#e07b39"></span> Pengeluaran</p>
  </section>
  <p class="insight ok">📊 Rata-rata pengeluaran ${formatIDR(avgExpense)} per bulan. Bulan paling hemat: <strong>${best.month}</strong> (${formatIDR(best.expense)}).</p>
  <section class="grid-3">${cards}</section>`;
}

export function drawReportCharts(state, months) {
  const canvas = document.getElementById("bars");
  if (!canvas) return;
  const history = HISTORY.slice(0, 5).map((row) => ({ ...row }));
  history.push({ month: "Nov 2026", income: totalIncome(state), expense: totalExpense(state) });
  const rows = months === 3 ? history.slice(-3) : history;
  drawBars(canvas, rows, rows.map((r) => r.month.replace(" 2026", "")));
}
