
const user = { name: "xyz", role: "Student", wallet: 2500 };

const orders = [
  { id: "#1021", items: "2x Chicken Burger, 1x Iced Tea", total: 850, status: "Preparing", date: "Today" },
  { id: "#1012", items: "3x Samosa, 1x Iced Tea", total: 390, status: "Completed", date: "Oct 29" },
  { id: "#1010", items: "1x Chicken Burger", total: 350, status: "Completed", date: "Oct 27" },
  { id: "#1004", items: "1x Veg Fried Rice", total: 400, status: "Completed", date: "Oct 24" },
];

const complaints = [
  { id: "C-0042", text: "Order delayed by 20 minutes", status: "In Review", date: "Oct 28" },
  { id: "C-0037", text: "Wrong item received", status: "Resolved", date: "Oct 24" },
];


const statusClass = (status) => status.toLowerCase().replace(/\s+/g, "-");
const formatRs = (n) =>
  "Rs " + n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

function escapeHTML(str) {
  const div = document.createElement("div");
  div.textContent = str;
  return div.innerHTML;
}


function renderHeader() {
  document.getElementById("userName").textContent = `${user.name} (${user.role})`;
  document.getElementById("walletBalance").textContent = formatRs(user.wallet);
}

function renderOrders() {
  const body = document.getElementById("ordersBody");
  body.innerHTML = orders
    .map(
      (o) => `
      <tr>
        <td><a href="orders.html?id=${encodeURIComponent(o.id.slice(1))}" class="link-id">${escapeHTML(o.id)}</a></td>
        <td>${escapeHTML(o.items)}</td>
        <td class="total">Rs ${o.total}</td>
        <td><span class="badge ${statusClass(o.status)}">${escapeHTML(o.status)}</span></td>
        <td class="date">${escapeHTML(o.date)}</td>
      </tr>`
    )
    .join("");

  const active = orders.find((o) => o.status === "Preparing");
  if (active) {
    document.getElementById("activeOrder").textContent = `${active.id} - ${active.status}`;
  }
}

function renderComplaints() {
  const list = document.getElementById("complaintsList");
  list.innerHTML = complaints
    .map(
      (c) => `
      <li>
        <a href="complaint-tracking.html?id=${encodeURIComponent(c.id)}" class="link-id">${escapeHTML(c.id)}</a>
        <span>${escapeHTML(c.text)}</span>
        <span><span class="badge ${statusClass(c.status)}">${escapeHTML(c.status)}</span></span>
        <span class="date">${escapeHTML(c.date)}</span>
      </li>`
    )
    .join("");

  const open = complaints.filter((c) => c.status !== "Resolved").length;
  document.getElementById("openComplaints").textContent = open;
}


function startCountdown(elId, startSeconds) {
  const el = document.getElementById(elId);
  let remaining = startSeconds;

  const tick = () => {
    const m = String(Math.floor(remaining / 60)).padStart(2, "0");
    const s = String(remaining % 60).padStart(2, "0");
    el.textContent = `${m}:${s}`;
    if (remaining > 0) remaining--;
    else clearInterval(timer);
  };

  tick();
  const timer = setInterval(tick, 1000);
}


function bindEvents() {
  document.getElementById("newComplaintBtn").addEventListener("click", () => {
    window.location.href = "submit-complaint.html";
  });

  document.getElementById("logoutLink").addEventListener("click", (e) => {
    if (!confirm("Are you sure you want to log out?")) e.preventDefault();
  });
}



document.addEventListener("DOMContentLoaded", () => {
  renderHeader();
  renderOrders();
  renderComplaints();
  startCountdown("countdown", 8 * 60 + 42);
  bindEvents();
});