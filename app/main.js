// main.js — app bootstrap and hash router.
//
// One job: own the page lifecycle. Reads the hash (#/dashboard, #/transaksi,
// #/anggaran, #/tujuan, #/laporan), renders the matching view, marks the nav
// link active, draws the charts, and wires that page's controls. State lives
// in data.js and persists to localStorage on every change.

import { loadState, saveState } from "./data.js";
import {
  drawDashboardCharts, drawReportCharts, renderBudgets, renderDashboard,
  renderGoals, renderReport, renderTransactions,
} from "./views.js";

const PAGES = {
  "/dashboard": { title: "Dashboard", render: renderDashboard, draw: drawDashboardCharts },
  "/transaksi": { title: "Transaksi", render: renderTransactions, draw: null },
  "/anggaran": { title: "Anggaran", render: renderBudgets, draw: null },
  "/tujuan": { title: "Tujuan", render: renderGoals, draw: null },
  "/laporan": { title: "Laporan", render: renderReport, draw: drawReportCharts },
};

const state = loadState();
const filter = { category: "semua", query: "" };
let reportMonths = 6;

const app = document.getElementById("app");
const navLinks = [...document.querySelectorAll(".nav a")];

function currentPath() {
  const hash = window.location.hash || "#/dashboard";
  const path = hash.slice(1);
  return PAGES[path] ? path : "/dashboard";
}

function render() {
  const path = currentPath();
  const page = PAGES[path];
  const html = path === "/transaksi"
    ? page.render(state, filter)
    : path === "/laporan"
      ? page.render(state, reportMonths)
      : page.render(state);
  app.innerHTML = html;
  document.title = `${page.title} — Anggaran Rumah Tangga`;
  for (const link of navLinks) {
    link.classList.toggle("active", link.getAttribute("href") === `#${path}`);
    if (link.getAttribute("href") === `#${path}`) link.setAttribute("aria-current", "page");
    else link.removeAttribute("aria-current");
  }
  if (page.draw) page.draw(state, reportMonths);
  wirePage(path);
}

function rerender() {
  saveState(state);
  render();
}

function wirePage(path) {
  if (path === "/transaksi") {
    const form = document.getElementById("add-form");
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      const date = document.getElementById("add-date").value;
      const category = document.getElementById("add-category").value;
      const note = document.getElementById("add-note").value.trim();
      const amount = Number(document.getElementById("add-amount").value);
      const status = document.getElementById("add-status");
      if (!date || !note || !(amount > 0)) {
        status.textContent = "Lengkapi tanggal, catatan, dan jumlah yang benar.";
        return;
      }
      state.expenses.push({ id: `exp-${Date.now()}`, date, category, note, amount });
      const message = `Tercatat: ${note} — Rp ${amount.toLocaleString("id-ID")}.`;
      form.reset();
      document.getElementById("add-date").value = "2026-11-26";
      rerender();
      document.getElementById("add-status").textContent = message;
    });
    document.getElementById("filter-category").addEventListener("change", (event) => {
      filter.category = event.target.value;
      render();
    });
    document.getElementById("filter-query").addEventListener("input", (event) => {
      filter.query = event.target.value;
      render();
    });
    for (const button of app.querySelectorAll("[data-delete]")) {
      button.addEventListener("click", () => {
        const id = button.getAttribute("data-delete");
        const index = state.expenses.findIndex((t) => t.id === id);
        if (index >= 0) state.expenses.splice(index, 1);
        rerender();
      });
    }
  }

  if (path === "/anggaran") {
    for (const form of app.querySelectorAll("[data-budget]")) {
      form.addEventListener("submit", (event) => {
        event.preventDefault();
        const id = form.getAttribute("data-budget");
        const value = Number(form.querySelector("input").value);
        if (value >= 0) state.budgets[id] = value;
        rerender();
      });
    }
  }

  if (path === "/tujuan") {
    for (const form of app.querySelectorAll("[data-goal]")) {
      form.addEventListener("submit", (event) => {
        event.preventDefault();
        const id = form.getAttribute("data-goal");
        const value = Number(form.querySelector("input").value);
        const goal = state.goals.find((g) => g.id === id);
        if (goal && value > 0) {
          goal.saved += value;
          goal.addedThisMonth += value;
        }
        rerender();
      });
    }
  }

  if (path === "/laporan") {
    for (const button of app.querySelectorAll("[data-period]")) {
      button.addEventListener("click", () => {
        reportMonths = Number(button.getAttribute("data-period"));
        render();
      });
    }
  }
}

window.addEventListener("hashchange", render);
render();
