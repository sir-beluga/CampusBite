const ORDERS = [
  { id: 1021, items: "2x Chicken Burger, 1x Iced Tea", total: 850, pickup: "12:30 PM", status: "preparing", date: "Today" },
  { id: 1012, items: "3x Samosa, 1x Iced Tea",         total: 390, pickup: "12:30 PM", status: "completed", date: "Oct 29" },
  { id: 1010, items: "1x Chicken Burger",              total: 350, pickup: "12:30 PM", status: "completed", date: "Oct 27" },
  { id: 1007, items: "2x Veg Fried Rice",              total: 800, pickup: "01:00 PM", status: "canceled",  date: "Oct 25" },
  { id: 1004, items: "1x Veg Fried Rice",              total: 400, pickup: "12:15 PM", status: "completed", date: "Oct 24" },
  { id: 1001, items: "2x Samosa",                      total: 160, pickup: "11:45 AM", status: "completed", date: "Oct 22" },
];
const LABEL = { preparing: "Preparing", completed: "Completed", canceled: "Canceled" };
const FILTERS = [
  { key: "all", label: "All", test: () => true },
  { key: "active", label: "Active", test: o => o.status === "preparing" },
  { key: "completed", label: "Completed", test: o => o.status === "completed" },
  { key: "canceled", label: "Canceled", test: o => o.status === "canceled" },
];
const state = { filter: "all", query: "" };
const $ = id => document.getElementById(id);
const rs = n => "Rs " + n.toLocaleString("en-US");

function renderTabs() {
  $("tabs").innerHTML = FILTERS.map(f => {
    const count = ORDERS.filter(f.test).length;
    return `<button class="tab" role="tab" data-key="${f.key}" aria-selected="${f.key === state.filter}">${f.label} (${count})</button>`;
  }).join("");
}

function renderRows() {
  const f = FILTERS.find(x => x.key === state.filter);
  const q = state.query.replace("#", "").trim();
  const list = ORDERS.filter(o => f.test(o) && String(o.id).includes(q));
  $("rows").innerHTML = list.map(o => `
    <tr>
      <td><span class="num">#${o.id}</span></td>
      <td>${o.items}</td>
      <td class="total">${rs(o.total)}</td>
      <td>${o.pickup}</td>
      <td><span class="pill ${o.status}">${o.status === "completed" ? "" : "<i></i>"}${LABEL[o.status]}</span></td>
      <td class="date">${o.date}</td>
      <td class="act">${o.status === "preparing"
        ? `<button class="btn primary" data-id="${o.id}" data-act="track">Track</button>`
        : `<button class="btn" data-id="${o.id}" data-act="view">View</button>`}</td>
    </tr>`).join("");
  $("empty").hidden = list.length > 0;
}

function openDialog(order, mode) {
  $("dlg-title").textContent = (mode === "track" ? "Tracking order #" : "Order #") + order.id;
  let body = `<dl>
    <dt>Items</dt><dd>${order.items}</dd>
    <dt>Total</dt><dd><strong>${rs(order.total)}</strong></dd>
    <dt>Pickup</dt><dd>${order.pickup}</dd>
    <dt>Date</dt><dd>${order.date}</dd>
    <dt>Status</dt><dd>${LABEL[order.status]}</dd>
  </dl>`;
  if (mode === "track") {
    body += `<ol class="steps">
      <li class="done">Order placed</li>
      <li class="now">Preparing in the kitchen</li>
      <li>Ready for pickup at ${order.pickup}</li>
    </ol>`;
  }
  $("dlg-body").innerHTML = body;
  $("dlg").showModal();
}

$("tabs").addEventListener("click", e => {
  const t = e.target.closest(".tab"); if (!t) return;
  state.filter = t.dataset.key; renderTabs(); renderRows();
});
$("search").addEventListener("input", e => { state.query = e.target.value; renderRows(); });
$("rows").addEventListener("click", e => {
  const b = e.target.closest("button[data-id]"); if (!b) return;
  openDialog(ORDERS.find(o => o.id === +b.dataset.id), b.dataset.act);
});
$("close").addEventListener("click", () => $("dlg").close());
$("dlg").addEventListener("click", e => { if (e.target === $("dlg")) $("dlg").close(); });

renderTabs(); renderRows();
