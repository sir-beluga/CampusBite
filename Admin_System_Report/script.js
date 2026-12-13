const baseline = {
  orders: 4620, sales: 1128300, cancelled: 61,
  days: [
    { label: "Nov 1", value: 152 }, { label: "Nov 2", value: 164 },
    { label: "Nov 3", value: 148 }, { label: "Nov 4", value: 158 },
    { label: "Nov 5", value: 142 }, { label: "Nov 6", value: 181 },
    { label: "Nov 7", value: 183 },
  ],
  statuses: [
    { name: "Completed", value: 4520, color: "completed" },
    { name: "Pending", value: 14, color: "pending" },
    { name: "Preparing", value: 17, color: "preparing" },
    { name: "Ready for Pickup", value: 8, color: "ready" },
    { name: "Canceled", value: 61, color: "cancelled" },
  ],
  canteens: [
    { name: "Main Canteen", orders: 2140, sales: 522000, share: 46 },
    { name: "Cafe Corner", orders: 1320, sales: 321500, share: 28 },
    { name: "Juice Bar", orders: 780, sales: 190800, share: 17 },
    { name: "Bakery", orders: 380, sales: 94000, share: 8 },
  ],
};

const formatNumber = (value) => new Intl.NumberFormat("en-US").format(value);
const formatRs = (value) => `Rs ${formatNumber(value)}`;

function renderReport(data) {
  document.querySelector("#total-orders").textContent = formatNumber(data.orders);
  document.querySelector("#total-sales").textContent = formatRs(data.sales);
  document.querySelector("#average-order").textContent = formatRs(Math.round(data.sales / data.orders));
  document.querySelector("#cancelled-orders").textContent = formatNumber(data.cancelled);

  const maxSales = Math.max(...data.days.map((day) => day.value));
  const chart = document.querySelector("#sales-chart");
  chart.style.gridTemplateColumns = `repeat(${data.days.length}, minmax(0, 1fr))`;
  chart.setAttribute("aria-label", `Sales per day: ${data.days.map((day) => `${day.label} ${day.value} thousand rupees`).join(", ")}`);
  chart.replaceChildren(...data.days.map((day) => {
    const column = document.createElement("div");
    column.className = "bar-column";
    const bar = document.createElement("div");
    bar.className = "bar";
    bar.style.height = `${(day.value / maxSales) * 86}%`;
    const value = document.createElement("span");
    value.className = "bar-value";
    value.textContent = `${day.value}k`;
    const label = document.createElement("span");
    label.className = "bar-label";
    label.textContent = day.label;
    bar.append(value);
    column.append(bar, label);
    return column;
  }));

  const statusList = document.querySelector("#status-list");
  const maxStatus = Math.max(...data.statuses.map((status) => status.value));
  statusList.replaceChildren(...data.statuses.map((status) => {
    const row = document.createElement("div");
    row.className = "status-row";
    const name = document.createElement("span");
    name.className = "status-name";
    name.textContent = status.name;
    const track = document.createElement("div");
    track.className = "status-track";
    track.setAttribute("aria-hidden", "true");
    const fill = document.createElement("div");
    fill.className = `status-fill ${status.color}`;
    fill.style.width = `${Math.max(1.4, (status.value / maxStatus) * 100)}%`;
    track.append(fill);
    const count = document.createElement("strong");
    count.className = "status-count";
    count.textContent = formatNumber(status.value);
    row.append(name, track, count);
    return row;
  }));

  const tableRows = document.querySelector("#canteen-rows");
  tableRows.replaceChildren(...data.canteens.map((canteen, index) => {
    const row = document.createElement("tr");
    const cells = [String(index + 1), canteen.name, formatNumber(canteen.orders), formatRs(canteen.sales), `${canteen.share}%`];
    cells.forEach((value) => {
      const cell = document.createElement("td");
      cell.textContent = value;
      row.append(cell);
    });
    return row;
  }));
}

function getReportForDates(from, to) {
  const first = new Date(`${from}T00:00:00`);
  const last = new Date(`${to}T00:00:00`);
  const dayCount = Math.min(14, Math.round((last - first) / 86400000) + 1);
  const totalDays = Math.round((last - first) / 86400000) + 1;
  const factor = totalDays / baseline.days.length;
  const days = Array.from({ length: dayCount }, (_, index) => {
    const dayOffset = dayCount === 1 ? 0 : Math.round((index * (totalDays - 1)) / (dayCount - 1));
    const source = baseline.days[dayOffset % baseline.days.length];
    const date = new Date(first);
    date.setDate(first.getDate() + dayOffset);
    return { label: date.toLocaleDateString("en-US", { month: "short", day: "numeric" }), value: source.value };
  });
  const orders = Math.round(baseline.orders * factor);
  const sales = Math.round(baseline.sales * factor);
  return {
    orders, sales, cancelled: Math.round(baseline.cancelled * factor), days,
    statuses: baseline.statuses.map((status) => ({ ...status, value: Math.round(status.value * factor) })),
    canteens: baseline.canteens.map((canteen) => ({ ...canteen, orders: Math.round(canteen.orders * factor), sales: Math.round(canteen.sales * factor) })),
  };
}

let activeReport = baseline;
const filterForm = document.querySelector("#date-filter");
const fromInput = document.querySelector("#from-date");
const toInput = document.querySelector("#to-date");
let toastTimer;

filterForm.addEventListener("submit", (event) => {
  event.preventDefault();
  if (!fromInput.value || !toInput.value || fromInput.value > toInput.value) {
    toInput.setCustomValidity("Choose an end date on or after the start date.");
    toInput.reportValidity();
    toInput.addEventListener("change", () => toInput.setCustomValidity(""), { once: true });
    return;
  }
  activeReport = getReportForDates(fromInput.value, toInput.value);
  renderReport(activeReport);
});

function showToast(message) {
  const toast = document.querySelector("#toast");
  toast.textContent = message;
  toast.classList.add("is-visible");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("is-visible"), 2600);
}

function exportCsv() {
  const rows = [
    ["CampusBite System Report"], ["From", fromInput.value, "To", toInput.value], [],
    ["Summary", "Value"], ["Total orders", activeReport.orders], ["Total sales", activeReport.sales],
    ["Average order value", Math.round(activeReport.sales / activeReport.orders)], ["Cancelled orders", activeReport.cancelled], [],
    ["Daily sales (Rs thousand)"], ["Date", "Sales (Rs thousand)"],
    ...activeReport.days.map((day) => [day.label, day.value]), [],
    ["Orders by status"], ["Status", "Orders"],
    ...activeReport.statuses.map((status) => [status.name, status.value]), [],
    ["Top canteens"], ["#", "Canteen", "Orders", "Sales (Rs)", "Share"],
    ...activeReport.canteens.map((canteen, index) => [index + 1, canteen.name, canteen.orders, canteen.sales, `${canteen.share}%`]),
  ];
  const csv = rows.map((row) => row.map((cell) => `"${String(cell ?? "").replaceAll('"', '""')}"`).join(",")).join("\r\n");
  const blob = new Blob(["\ufeff", csv], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `campusbite-system-report-${fromInput.value}-to-${toInput.value}.csv`;
  document.body.append(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
  showToast("CSV report downloaded.");
}

document.querySelector("#export-button").addEventListener("click", () => {
  const choice = window.prompt("Type CSV to download the report, or PDF to print/save it as a PDF.", "CSV");
  if (!choice) return;
  if (choice.trim().toLowerCase() === "csv") exportCsv();
  else if (choice.trim().toLowerCase() === "pdf") window.print();
  else showToast("Choose CSV or PDF.");
});

renderReport(baseline);
