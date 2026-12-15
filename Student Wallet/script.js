const STARTING_BALANCE = 2500;
const ORDER_COST = 850;
let balance = Number(localStorage.getItem('campusbiteWalletBalance')) || STARTING_BALANCE;
let paymentComplete = localStorage.getItem('campusbiteOrder1021Paid') === 'true';

const balanceLabel = document.querySelector('#wallet-balance');
const paymentBalance = document.querySelector('#payment-balance');
const balanceAfter = document.querySelector('#balance-after');
const resultCard = document.querySelector('#payment-result');
const paymentMessage = document.querySelector('#payment-message');
const transactions = document.querySelector('#transactions');
const toast = document.querySelector('#toast');

function money(value, decimals = false) {
  return `Rs ${Number(value).toLocaleString('en-IN', {
    minimumFractionDigits: decimals ? 2 : 0,
    maximumFractionDigits: decimals ? 2 : 0
  })}`;
}

function updateWallet() {
  balanceLabel.textContent = money(balance, true);
  paymentBalance.textContent = money(balance);
  balanceAfter.textContent = money(Math.max(0, balance - ORDER_COST));
  document.querySelector('#pay-button').disabled = paymentComplete;
  document.querySelector('#pay-button').textContent = paymentComplete ? 'Order paid' : 'Pay with wallet';
}

function addTransaction(date, description, type, amount, currentBalance) {
  const row = document.createElement('tr');
  const cells = [date, description, type];
  cells.forEach((value) => {
    const cell = document.createElement('td');
    cell.textContent = value;
    row.append(cell);
  });
  const amountCell = document.createElement('td');
  amountCell.className = type === 'Credit' ? 'credit' : 'debit';
  amountCell.textContent = `${type === 'Credit' ? '+' : '-'} ${money(amount)}`;
  row.append(amountCell);
  const balanceCell = document.createElement('td');
  const strong = document.createElement('strong');
  strong.textContent = money(currentBalance);
  balanceCell.append(strong);
  row.append(balanceCell);
  transactions.prepend(row);
}

function showToast(message) {
  toast.textContent = message;
  toast.classList.add('show');
  window.clearTimeout(showToast.timer);
  showToast.timer = window.setTimeout(() => toast.classList.remove('show'), 2600);
}

document.querySelectorAll('[data-amount]').forEach((button) => {
  button.addEventListener('click', () => {
    document.querySelector('#amount').value = button.dataset.amount;
  });
});

document.querySelector('#topup-form').addEventListener('submit', (event) => {
  event.preventDefault();
  const amount = Number(document.querySelector('#amount').value);
  if (!Number.isFinite(amount) || amount <= 0) return;
  balance += amount;
  localStorage.setItem('campusbiteWalletBalance', String(balance));
  addTransaction(new Intl.DateTimeFormat('en', { month: 'short', day: '2-digit' }).format(new Date()), 'Wallet top-up', 'Credit', amount, balance);
  updateWallet();
  showToast(`${money(amount)} added to your mock wallet`);
});

document.querySelector('#pay-button').addEventListener('click', () => {
  if (paymentComplete) return;
  if (balance < ORDER_COST) {
    paymentMessage.textContent = 'Your wallet balance is too low for this order.';
    return;
  }
  balance -= ORDER_COST;
  paymentComplete = true;
  localStorage.setItem('campusbiteWalletBalance', String(balance));
  localStorage.setItem('campusbiteOrder1021Paid', 'true');
  paymentMessage.textContent = '';
  addTransaction(new Intl.DateTimeFormat('en', { month: 'short', day: '2-digit' }).format(new Date()), 'Order #1021', 'Debit', ORDER_COST, balance);
  resultCard.classList.remove('pending');
  resultCard.querySelector('h2').textContent = 'Payment successful';
  resultCard.querySelector('p').textContent = 'Order #1021 confirmed - Rs 850 paid';
  resultCard.querySelector('.checkmark').textContent = '✓';
  updateWallet();
  showToast('Order #1021 paid with your mock wallet');
});

document.querySelector('#cancel-button').addEventListener('click', () => {
  paymentMessage.textContent = 'Payment cancelled. Your wallet balance was not changed.';
  showToast('Payment cancelled');
});

document.querySelector('#track-button').addEventListener('click', () => {
  showToast('Order #1021 is being prepared');
});

if (paymentComplete) {
  resultCard.querySelector('h2').textContent = 'Payment successful';
  resultCard.querySelector('p').textContent = 'Order #1021 confirmed - Rs 850 paid';
} else if (balance < ORDER_COST) {
  resultCard.classList.add('pending');
  resultCard.querySelector('.checkmark').textContent = '!';
  resultCard.querySelector('h2').textContent = 'Payment pending';
  resultCard.querySelector('p').textContent = 'Add funds to pay for order #1021';
}

updateWallet();
