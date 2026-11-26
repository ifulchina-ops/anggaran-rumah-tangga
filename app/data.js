// data.js — household budget data: seed figures, persistence, totals.
//
// One job: own the numbers. The seed is one real month (November 2026) for a
// four-person household in Sinjai, South Sulawesi: salary plus a small online
// side income, expenses across nine categories, and three savings goals.
// Every total the site shows is computed from these rows, so the figures
// always add up. Edits persist in localStorage under STORAGE_KEY.

export const STORAGE_KEY = "anggaran-rumah-tangga-v1";
export const MONTH_LABEL = "November 2026";

export const CATEGORIES = [
  { id: "belanja", name: "Belanja Harian", color: "#2f9e6e", icon: "🛒" },
  { id: "makan", name: "Makan & Jajan", color: "#e07b39", icon: "🍜" },
  { id: "listrik", name: "Listrik & Air", color: "#d9a521", icon: "💡" },
  { id: "transportasi", name: "Transportasi", color: "#3e7cb1", icon: "🛵" },
  { id: "pendidikan", name: "Pendidikan Anak", color: "#7a5fd0", icon: "📚" },
  { id: "kesehatan", name: "Kesehatan", color: "#c94f6d", icon: "💊" },
  { id: "pulsa", name: "Pulsa & Internet", color: "#0f766e", icon: "📱" },
  { id: "hiburan", name: "Hiburan", color: "#a34d8f", icon: "🎬" },
  { id: "cicilan", name: "Cicilan Motor", color: "#5b6b7c", icon: "🏍️" },
];

export const BUDGETS = {
  belanja: 2400000,
  makan: 1200000,
  listrik: 650000,
  transportasi: 900000,
  pendidikan: 1100000,
  kesehatan: 400000,
  pulsa: 350000,
  hiburan: 300000,
  cicilan: 850000,
};

export const INCOME = [
  { id: "inc-1", date: "2026-11-01", note: "Gaji pokok", amount: 8500000 },
  { id: "inc-2", date: "2026-11-06", note: "Jualan online — pulsa & aksesoris", amount: 420000 },
  { id: "inc-3", date: "2026-11-14", note: "Jualan online — pulsa & aksesoris", amount: 380000 },
  { id: "inc-4", date: "2026-11-22", note: "Jualan online — pulsa & aksesoris", amount: 400000 },
];

// [date, category, note, amount] — November 2026 spending, as recorded.
const EXPENSE_ROWS = [
  ["2026-11-01", "belanja", "Pasar pagi — sayur & lauk", 185000],
  ["2026-11-01", "pendidikan", "SPP anak bulan November", 650000],
  ["2026-11-02", "makan", "Nasi padang sekeluarga", 96000],
  ["2026-11-02", "transportasi", "Pertalite", 100000],
  ["2026-11-03", "belanja", "Beras 10 kg + minyak goreng", 245000],
  ["2026-11-03", "pulsa", "Paket data keluarga", 150000],
  ["2026-11-04", "makan", "Jajan anak sekolah", 45000],
  ["2026-11-05", "belanja", "Pasar pagi", 162000],
  ["2026-11-05", "pendidikan", "Buku & alat tulis", 210000],
  ["2026-11-05", "cicilan", "Cicilan motor bulan November", 850000],
  ["2026-11-06", "makan", "Bakso malam minggu", 88000],
  ["2026-11-07", "listrik", "Token listrik 200k", 200000],
  ["2026-11-07", "transportasi", "Pertalite", 100000],
  ["2026-11-08", "belanja", "Belanja mingguan", 310000],
  ["2026-11-08", "hiburan", "Langganan streaming", 65000],
  ["2026-11-09", "makan", "Kopi & gorengan", 52000],
  ["2026-11-09", "kesehatan", "Obat & vitamin", 125000],
  ["2026-11-10", "makan", "Jajan anak sekolah", 50000],
  ["2026-11-10", "pendidikan", "Les tambahan anak", 240000],
  ["2026-11-11", "belanja", "Pasar pagi", 148000],
  ["2026-11-12", "listrik", "Tagihan PDAM", 145000],
  ["2026-11-12", "transportasi", "Ojek online", 85000],
  ["2026-11-13", "makan", "Ayam geprek", 142000],
  ["2026-11-14", "belanja", "Beras 10 kg", 132000],
  ["2026-11-15", "belanja", "Belanja mingguan", 295000],
  ["2026-11-15", "transportasi", "Pertalite", 120000],
  ["2026-11-16", "makan", "Nasi padang", 98000],
  ["2026-11-16", "hiburan", "Nonton & jajan", 175000],
  ["2026-11-17", "pulsa", "Pulsa + paket data", 200000],
  ["2026-11-18", "makan", "Jajan anak sekolah", 48000],
  ["2026-11-18", "kesehatan", "Periksa puskesmas", 60000],
  ["2026-11-19", "belanja", "Pasar pagi", 171000],
  ["2026-11-20", "makan", "Sate ayam", 165000],
  ["2026-11-20", "transportasi", "Pertalite", 100000],
  ["2026-11-21", "listrik", "Token listrik 250k", 250000],
  ["2026-11-21", "makan", "Kopi & gorengan", 55000],
  ["2026-11-22", "belanja", "Belanja mingguan", 302000],
  ["2026-11-23", "makan", "Bakso", 92000],
  ["2026-11-24", "makan", "Jajan anak sekolah", 46000],
  ["2026-11-24", "transportasi", "Parkir & ojek", 65000],
  ["2026-11-25", "makan", "Nasi padang", 134000],
  ["2026-11-25", "transportasi", "Servis motor ringan", 185000],
  ["2026-11-26", "makan", "Es teh & gorengan", 64000],
  ["2026-11-26", "makan", "Traktir tetangga", 125000],
];

export const GOALS = [
  { id: "dana-darurat", name: "Dana Darurat", target: 10000000, saved: 6250000, addedThisMonth: 500000, note: "Target 6x pengeluaran bulanan" },
  { id: "liburan", name: "Liburan Keluarga", target: 3500000, saved: 2100000, addedThisMonth: 300000, note: "Pantai & penginapan, libur sekolah" },
  { id: "dp-motor", name: "DP Motor Baru", target: 5000000, saved: 1850000, addedThisMonth: 200000, note: "Ganti motor lama yang sering mogok" },
];

// Income vs spending for the last six months (for the Laporan chart).
export const HISTORY = [
  { month: "Jun 2026", income: 9400000, expense: 7980000 },
  { month: "Jul 2026", income: 9550000, expense: 8120000 },
  { month: "Agu 2026", income: 9700000, expense: 7890000 },
  { month: "Sep 2026", income: 9700000, expense: 8450000 },
  { month: "Okt 2026", income: 9700000, expense: 7640000 },
  { month: "Nov 2026", income: 9700000, expense: 7325000 },
];

export function seedState() {
  return {
    budgets: { ...BUDGETS },
    income: INCOME.map((row) => ({ ...row })),
    expenses: EXPENSE_ROWS.map(([date, category, note, amount], i) => ({
      id: `exp-${i + 1}`,
      date,
      category,
      note,
      amount,
    })),
    goals: GOALS.map((goal) => ({ ...goal })),
  };
}

export function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return seedState();
    const parsed = JSON.parse(raw);
    if (!parsed || !Array.isArray(parsed.expenses) || !parsed.budgets) return seedState();
    return parsed;
  } catch {
    return seedState();
  }
}

export function saveState(state) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

export function categoryOf(id) {
  return CATEGORIES.find((c) => c.id === id) ?? { id, name: id, color: "#888888", icon: "•" };
}

export function totalIncome(state) {
  return state.income.reduce((sum, row) => sum + row.amount, 0);
}

export function totalExpense(state) {
  return state.expenses.reduce((sum, row) => sum + row.amount, 0);
}

export function spentByCategory(state) {
  const spent = Object.fromEntries(CATEGORIES.map((c) => [c.id, 0]));
  for (const row of state.expenses) {
    if (row.category in spent) spent[row.category] += row.amount;
  }
  return spent;
}

export function totalSavedThisMonth(state) {
  return state.goals.reduce((sum, goal) => sum + goal.addedThisMonth, 0);
}

const idr = new Intl.NumberFormat("id-ID", {
  style: "currency",
  currency: "IDR",
  maximumFractionDigits: 0,
});

export function formatIDR(amount) {
  return idr.format(amount);
}

export function formatShort(amount) {
  if (amount >= 1000000) return `Rp ${(amount / 1000000).toLocaleString("id-ID", { maximumFractionDigits: 2 })} jt`;
  return formatIDR(amount);
}

export function formatDate(iso) {
  const [, month, day] = iso.split("-").map(Number);
  const names = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"];
  return `${day} ${names[month - 1]} 2026`;
}
