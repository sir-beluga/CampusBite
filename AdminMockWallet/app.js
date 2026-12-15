const stats = { balance: 186500, topups: 12000, payments: 48500, failed: 2 };
const transactions = [
  { time: "12:05", user: "Student A", desc: "Order #1021 payment", amount: -850, status: "success" },
  { time: "11:40", user: "Student B", desc: "Wallet top-up", amount: 500, status: "success" },
  { time: "11:22", user: "Student C", desc: "Order #1019 payment", amount: -240, status: "success" },
  { time: "10:58", user: "Student D", desc: "Order #1018 payment", amount: -520, status: "failed" },
  { time: "10:30", user: "Student A", desc: "Wallet top-up", amount: 1000, status: "success" },
  { time: "10:12", user: "Student E", desc: "Order #1017 payment", amount: -800, status: "success" },
  { time: "09:47", user: "Student F", desc: "Wallet top-up", amount: 200, status: "success" },
];
const MAX_ROWS = 10;
const MAX_AMOUNT = 50000;
let freshId = null;

const $ = id => document.getElementById(id);
const rs = n => "Rs " + n.toLocaleString("en-US");

function renderStats() {
  const items = [
    ["Total wallet balance (simulated)", rs(stats.balance)],
    ["Top-ups today", rs(stats.topups)],
    ["Payments today", rs(stats.payments)],
    ["Failed payments", String(stats.failed)],
  ];
  $("stats").replaceChildren(...items.map(([label, value]) => {
    const card = document.createElement("div");
    card.className = "card stat";
    const p = document.createElement("p"), strong = document.createElement("strong");
    p.textContent = label; strong.textContent = value;
    card.append(p, strong);
    return card;
  }));
}

function renderRows() {
  $("rows").replaceChildren(...transactions.map(t => {
    const tr = document.createElement("tr");
    if (t.id === freshId) tr.className = "new";
    const sign = t.amount < 0 ? "- " : "+ ";
    const cells = [
      ["time", t.time],
      ["user", t.user],
      ["", t.desc],
      ["amt " + (t.amount < 0 ? "out" : "in"), sign + rs(Math.abs(t.amount))],
    ];
    cells.forEach(([cls, text]) => {
      const td = document.createElement("td");
      td.className = cls.startsWith("amt") ? "" : cls;
      if (cls.startsWith("amt")) {
        const span = document.createElement("span");
        span.className = cls; span.textContent = text; td.append(span);
      } else td.textContent = text;
      tr.append(td);
    });
    const status = document.createElement("td");
    status.innerHTML = `<span class="pill ${t.status}"><i></i>${t.status === "success" ? "Success" : "Failed"}</span>`;
    tr.append(status);
    return tr;
  }));
}

function setError(name, msg) {
  $(name + "-err").textContent = msg;
  if (msg) $(name).setAttribute("aria-invalid", "true"); else $(name).removeAttribute("aria-invalid");
}

$("form").addEventListener("submit", e => {
  e.preventDefault();
  $("ok").textContent = "";
  const email = $("email").value.trim();
  const raw = $("amount").value.replace(/,/g, "").trim();
  const amount = Number(raw);

  const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  const amountOk = /^\d+$/.test(raw) && amount >= 1 && amount <= MAX_AMOUNT;
  setError("email", emailOk ? "" : "Enter a valid student email.");
  setError("amount", amountOk ? "" : `Enter a whole amount between 1 and ${MAX_AMOUNT.toLocaleString("en-US")}.`);
  if (!emailOk) return $("email").focus();
  if (!amountOk) return $("amount").focus();

  const time = new Date().toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });
  freshId = Date.now();
  transactions.unshift({ id: freshId, time, user: email, desc: "Wallet top-up", amount, status: "success" });
  transactions.length = Math.min(transactions.length, MAX_ROWS);
  stats.balance += amount; stats.topups += amount;
  renderStats(); renderRows();

  $("ok").textContent = `Added ${rs(amount)} to ${email}.`;
  e.target.reset();
});
["email", "amount"].forEach(n => $(n).addEventListener("input", () => setError(n, "")));

renderStats();
renderRows();
