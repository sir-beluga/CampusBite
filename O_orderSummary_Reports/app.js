const DEFAULT_RANGE = { from: "2026-11-01", to: "2026-11-07" };
const MAX_DAYS = 14;
const BASE = {
  days: [42, 46, 38, 44, 36, 52, 54],
  orders: 1284, sales: 312400, avg: 243, cancelled: 18,
  status: { completed: 1240, pending: 9, preparing: 11, ready: 6, canceled: 18 },
  items: [
    { name: "Chicken Burger", qty: 320, sales: 112000 },
    { name: "Veg Fried Rice", qty: 210, sales: 84000 },
    { name: "Samosa", qty: 150, sales: 12000 },
  ],
};
const PRICES = { "Chicken Burger": 350, "Veg Fried Rice": 400, "Samosa": 80 };

const $ = id => document.getElementById(id);
const rs = n => "Rs " + n.toLocaleString("en-US");
let current = null;

/* Dates */
const parse = s => { const [y, m, d] = s.split("-").map(Number); return new Date(y, m - 1, d); };
const dayCount = (a, b) => Math.round((parse(b) - parse(a)) / 86400000) + 1;
const label = (from, i) => {
  const d = parse(from); d.setDate(d.getDate() + i);
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
};

/* Mock data: the default range uses the fixed sample, other ranges get stable generated numbers */
function seeded(str) {
  let h = 2166136261;
  for (const c of str) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return () => { h = Math.imul(h ^ (h >>> 15), 2246822507); h ^= h >>> 13; return (h >>> 0) / 4294967296; };
}
function buildReport(from, to) {
  if (from === DEFAULT_RANGE.from && to === DEFAULT_RANGE.to) return { ...BASE, from, to };
  const rnd = seeded(from + to);
  const days = Array.from({ length: dayCount(from, to) }, () => 34 + Math.floor(rnd() * 22));
  const sales = days.reduce((a, b) => a + b, 0) * 1000;
  const orders = Math.round(sales / 243);
  const cancelled = Math.round(orders * 0.014);
  const live = { pending: 9, preparing: 11, ready: 6 };
  const completed = orders - cancelled - live.pending - live.preparing - live.ready;
  const items = BASE.items.map(i => {
    const s = Math.round((i.sales / BASE.sales) * sales / 100) * 100;
    return { name: i.name, sales: s, qty: Math.round(s / PRICES[i.name]) };
  });
  return {
    from, to, days, orders, sales, cancelled, avg: Math.round(sales / orders), items,
    status: { completed, ...live, canceled: cancelled },
  };
}

/* Rendering */
function render(r) {
  current = r;
  const cards = [["Total orders", r.orders.toLocaleString("en-US")], ["Total sales", rs(r.sales)],
                 ["Avg. order value", rs(r.avg)], ["Cancelled", String(r.cancelled)]];
  $("stats").replaceChildren(...cards.map(([l, v]) => {
    const c = document.createElement("div"); c.className = "card stat";
    const p = document.createElement("p"), s = document.createElement("strong");
    p.textContent = l; s.textContent = v; c.append(p, s); return c;
  }));

  const max = Math.max(...r.days), axisMax = max / 0.84, dense = r.days.length > 9;
  $("chart").className = "chart" + (dense ? " dense" : "");
  $("xl").className = "xl" + (dense ? " dense" : "");
  $("chart").innerHTML = r.days.map((v, i) =>
    `<div class="bar" title="${label(r.from, i)}: ${rs(v * 1000)}"><b>${v}k</b><i style="height:${(v / axisMax) * 100}%"></i></div>`).join("");
  $("xl").innerHTML = r.days.map((_, i) => `<span>${label(r.from, i)}</span>`).join("");

  const rows = [["Completed", r.status.completed, "var(--slate)"], ["Pending", r.status.pending, "var(--accent)"],
    ["Preparing", r.status.preparing, "var(--blue)"], ["Ready for Pickup", r.status.ready, "var(--green)"],
    ["Canceled", r.status.canceled, "var(--red)"]];
  const top = r.status.completed;
  $("status").innerHTML = rows.map(([name, n, color]) =>
    `<li>${name}<span class="track"><span class="fill" style="background:${color};width:${(n / top) * 82}%"></span><b>${n.toLocaleString("en-US")}</b></span></li>`).join("");

  $("items").innerHTML = r.items.map((it, i) =>
    `<tr><td>${i + 1}</td><td class="strong">${it.name}</td><td>${it.qty}</td><td class="strong">${rs(it.sales)}</td><td>${Math.round((it.sales / r.sales) * 100)}%</td></tr>`).join("");
}

/* Filters */
$("filters").addEventListener("submit", e => {
  e.preventDefault();
  const from = $("from").value, to = $("to").value;
  let msg = "";
  if (!from || !to) msg = "Choose both a start and an end date.";
  else if (from > to) msg = "The start date must be on or before the end date.";
  else if (dayCount(from, to) > MAX_DAYS) msg = `Choose a range of up to ${MAX_DAYS} days.`;
  $("range-err").textContent = msg;
  ["from", "to"].forEach(id => msg ? $(id).setAttribute("aria-invalid", "true") : $(id).removeAttribute("aria-invalid"));
  if (!msg) render(buildReport(from, to));
});

/* Export */
const menu = $("export-menu"), exportBtn = $("export-btn");
function toggleMenu(open) { menu.hidden = !open; exportBtn.setAttribute("aria-expanded", open); }
exportBtn.addEventListener("click", () => toggleMenu(menu.hidden));
document.addEventListener("click", e => { if (!e.target.closest(".export")) toggleMenu(false); });
document.addEventListener("keydown", e => { if (e.key === "Escape") { toggleMenu(false); exportBtn.focus(); } });

const q = v => `"${String(v).replace(/"/g, '""')}"`;
$("dl-csv").addEventListener("click", () => {
  const r = current;
  const lines = [
    ["Report", `${r.from} to ${r.to}`], ["Total orders", r.orders], ["Total sales (Rs)", r.sales],
    ["Avg. order value (Rs)", r.avg], ["Cancelled", r.cancelled], [],
    ["Date", "Sales (Rs)"], ...r.days.map((v, i) => [label(r.from, i), v * 1000]), [],
    ["Status", "Orders"], ...Object.entries(r.status), [],
    ["#", "Item", "Qty sold", "Sales (Rs)", "Share"],
    ...r.items.map((it, i) => [i + 1, it.name, it.qty, it.sales, Math.round((it.sales / r.sales) * 100) + "%"]),
  ];
  const blob = new Blob([lines.map(l => l.map(q).join(",")).join("\n")], { type: "text/csv;charset=utf-8" });
  const a = Object.assign(document.createElement("a"), { href: URL.createObjectURL(blob), download: `campusbite-report-${r.from}-to-${r.to}.csv` });
  a.click(); URL.revokeObjectURL(a.href); toggleMenu(false);
});
$("dl-pdf").addEventListener("click", () => { toggleMenu(false); window.print(); });

render(buildReport(DEFAULT_RANGE.from, DEFAULT_RANGE.to));
