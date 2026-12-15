const startingBalance = 42650;
let balance = startingBalance;
let transactions = [
  { time: "12:05 PM", order: "1021", student: "Student A", description: "Wallet payment", amount: 850, balance: 42650 },
  { time: "11:50 AM", order: "1020", student: "Student B", description: "Wallet payment", amount: 400, balance: 41800 },
  { time: "11:42 AM", order: "1019", student: "Student C", description: "Wallet payment", amount: 240, balance: 41400 },
  { time: "11:30 AM", order: "1018", student: "Student D", description: "Wallet payment", amount: 520, balance: 41160 },
  { time: "Oct 29", order: "", student: "Owner", description: "Payout (simulated)", amount: -10000, balance: 40640 },
];

const formatRs = (value, decimals = false) =>
  `Rs ${new Intl.NumberFormat("en-US", {
    minimumFractionDigits: decimals ? 2 : 0,
    maximumFractionDigits: decimals ? 2 : 0,
  }).format(value)}`;

function renderTransactions() {
  document.querySelector("#wallet-balance").textContent = formatRs(balance, true);
  const body = document.querySelector("#transactions");
  body.replaceChildren(...transactions.map((transaction) => {
    const row = document.createElement("tr");
    const time = document.createElement("td");
    time.textContent = transaction.time;
    const order = document.createElement("td");
    if (transaction.order) {
      const link = document.createElement("a");
      link.className = "order-link";
      link.href = `#order-${transaction.order}`;
      link.textContent = `#${transaction.order}`;
      order.append(link);
    } else {
      const dash = document.createElement("span");
      dash.className = "order-link";
      dash.textContent = "–";
      order.append(dash);
    }
    const student = document.createElement("td");
    student.textContent = transaction.student;
    const description = document.createElement("td");
    description.textContent = transaction.description;
    const amount = document.createElement("td");
    amount.className = transaction.amount > 0 ? "amount-credit" : "amount-debit";
    amount.textContent = `${transaction.amount > 0 ? "+" : "-"} ${formatRs(Math.abs(transaction.amount))}`;
    const currentBalance = document.createElement("td");
    currentBalance.className = "balance-cell";
    currentBalance.textContent = formatRs(transaction.balance);
    row.append(time, order, student, description, amount, currentBalance);
    return row;
  }));
}

document.querySelector("#payout-form").addEventListener("submit", (event) => {
  event.preventDefault();
  const amountInput = document.querySelector("#payout-amount");
  const message = document.querySelector("#form-message");
  const amount = Number(amountInput.value);
  message.hidden = true;

  if (!Number.isSafeInteger(amount) || amount <= 0) {
    message.textContent = "Enter a whole amount greater than Rs 0.";
    message.hidden = false;
    amountInput.focus();
    return;
  }
  if (amount > balance) {
    message.textContent = "The payout amount cannot exceed your wallet balance.";
    message.hidden = false;
    amountInput.focus();
    return;
  }

  balance -= amount;
  const now = new Date();
  const time = now.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
  transactions.unshift({
    time,
    order: "",
    student: "Owner",
    description: "Payout (simulated)",
    amount: -amount,
    balance,
  });
  renderTransactions();

  const notice = document.querySelector("#payment-notice");
  notice.querySelector("p").textContent = `Payout requested - ${formatRs(amount)} deducted from your mock wallet`;
  notice.querySelector("time").textContent = "Just now";
  notice.querySelector("time").removeAttribute("datetime");
  amountInput.value = "";
  message.textContent = "Payout simulated successfully.";
  message.style.color = "#0ba84b";
  message.hidden = false;
});

renderTransactions();
