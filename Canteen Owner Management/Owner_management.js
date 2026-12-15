const orders = [
  { id: '1021', customer: 'Student A', items: '2x Burger, 1x Tea', total: 850, pickup: '12:30 PM', status: 'Pending', payment: 'Wallet (paid, simulated)', lines: [['2x Chicken Burger', 700], ['1x Iced Tea', 150]] },
  { id: '1020', customer: 'Student B', items: '1x Fried Rice', total: 400, pickup: '12:20 PM', status: 'Preparing', payment: 'Wallet (paid, simulated)', lines: [['1x Veg Fried Rice', 400]] },
  { id: '1019', customer: 'Student C', items: '3x Samosa', total: 240, pickup: '12:15 PM', status: 'Ready for Pickup', payment: 'Wallet (paid, simulated)', lines: [['3x Samosa', 240]] },
  { id: '1018', customer: 'Student D', items: 'Burger, Juice', total: 520, pickup: '12:10 PM', status: 'Pending', payment: 'Wallet (paid, simulated)', lines: [['1x Chicken Burger', 370], ['1x Juice', 150]] },
  { id: '1017', customer: 'Student E', items: '2x Rice', total: 800, pickup: '12:00 PM', status: 'Completed', payment: 'Wallet (paid, simulated)', lines: [['2x Fried Rice', 800]] }
];

const stages = ['Pending', 'Preparing', 'Ready for Pickup', 'Completed'];
const filters = [
  { label: 'All', status: 'All' },
  { label: 'Pending (12)', status: 'Pending' },
  { label: 'Preparing (7)', status: 'Preparing' },
  { label: 'Ready (4)', status: 'Ready for Pickup' },
  { label: 'Completed', status: 'Completed' },
  { label: 'Canceled', status: 'Canceled' }
];
let currentFilter = 'All';
let activeFilter = 'Pending';
let selectedOrderId = '1021';

const filterContainer = document.querySelector('#filters');
const tableBody = document.querySelector('#orders-body');
const searchInput = document.querySelector('#search');
const emptyState = document.querySelector('#empty-state');
const toast = document.querySelector('#toast');

function statusClass(status) {
  return {
    Pending: 'status-pending',
    Preparing: 'status-preparing',
    'Ready for Pickup': 'status-ready',
    Completed: 'status-completed',
    Canceled: 'status-canceled'
  }[status] || 'status-completed';
}

function renderFilters() {
  filterContainer.replaceChildren();
  filters.forEach(({ label, status }) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = `filter${activeFilter === status ? ' active' : ''}`;
    button.textContent = label;
    button.setAttribute('aria-pressed', String(activeFilter === status));
    button.addEventListener('click', () => {
      currentFilter = status;
      activeFilter = status;
      renderFilters();
      renderOrders();
    });
    filterContainer.append(button);
  });
}

function renderOrders() {
  const query = searchInput.value.trim().replace(/^#/, '').toLowerCase();
  const visibleOrders = orders.filter((order) =>
    (currentFilter === 'All' || order.status === currentFilter) &&
    (!query || order.id.toLowerCase().includes(query) || order.customer.toLowerCase().includes(query))
  );

  tableBody.replaceChildren();
  visibleOrders.forEach((order) => {
    const row = document.createElement('tr');
    row.className = order.id === selectedOrderId ? 'selected' : '';
    row.dataset.orderId = order.id;
    const options = ['Pending', 'Preparing', 'Ready for Pickup', 'Completed', 'Canceled']
      .map((status) => `<option value="${status}"${order.status === status ? ' selected' : ''}>${status}</option>`)
      .join('');
    row.innerHTML = `
      <td class="order-id">#${order.id}</td>
      <td>${order.customer}</td>
      <td>${order.items}</td>
      <td class="total-cell">Rs ${order.total.toLocaleString('en-IN')}</td>
      <td>${order.pickup}</td>
      <td><span class="status ${statusClass(order.status)}">${order.status}</span></td>
      <td><select class="status-select" aria-label="Update status for order #${order.id}" data-order-select="${order.id}">${options}</select></td>`;
    tableBody.append(row);
  });
  emptyState.hidden = visibleOrders.length > 0;
  if (visibleOrders.some((order) => order.id === selectedOrderId)) renderDetails();
}

function renderDetails() {
  const order = orders.find((item) => item.id === selectedOrderId) || orders[0];
  if (!order) return;
  selectedOrderId = order.id;
  document.querySelector('#details-title').textContent = `Order #${order.id} details`;
  document.querySelector('#order-meta').textContent = `${order.customer} | Pickup ${order.pickup} | Payment: ${order.payment}`;

  const lineItems = document.querySelector('#line-items');
  lineItems.replaceChildren();
  order.lines.forEach(([name, amount]) => {
    const line = document.createElement('div');
    line.className = 'line-item';
    const label = document.createElement('span');
    label.textContent = name;
    const price = document.createElement('strong');
    price.textContent = `Rs ${amount.toLocaleString('en-IN')}`;
    line.append(label, price);
    lineItems.append(line);
  });
  document.querySelector('#details-total').textContent = `Rs ${order.total.toLocaleString('en-IN')}`;

  const progress = document.querySelector('#progress');
  progress.replaceChildren();
  const stageIndex = stages.indexOf(order.status);
  stages.forEach((stage, index) => {
    const step = document.createElement('li');
    step.className = `progress-step${index < stageIndex ? ' done' : ''}${index === stageIndex ? ' current' : ''}`;
    const dot = document.createElement('span');
    dot.className = 'progress-dot';
    const label = document.createElement('span');
    label.textContent = stage;
    step.append(dot, label);
    progress.append(step);
  });

  document.querySelectorAll('[data-set-status]').forEach((button) => {
    button.disabled = order.status === 'Canceled';
  });
  document.querySelector('#cancel-order').disabled = ['Completed', 'Canceled'].includes(order.status);
}

function updateStatus(orderId, status) {
  const order = orders.find((item) => item.id === orderId);
  if (!order || order.status === status) return;
  order.status = status;
  selectedOrderId = order.id;
  renderOrders();
  renderDetails();
  showToast(`Order #${order.id} updated to ${status}`);
}

function showToast(message) {
  toast.textContent = message;
  toast.classList.add('show');
  window.clearTimeout(showToast.timer);
  showToast.timer = window.setTimeout(() => toast.classList.remove('show'), 2200);
}

tableBody.addEventListener('click', (event) => {
  const row = event.target.closest('tr[data-order-id]');
  if (!row || event.target.closest('select')) return;
  selectedOrderId = row.dataset.orderId;
  renderOrders();
  renderDetails();
});

tableBody.addEventListener('change', (event) => {
  const select = event.target.closest('select[data-order-select]');
  if (select) updateStatus(select.dataset.orderSelect, select.value);
});

searchInput.addEventListener('input', renderOrders);
document.querySelectorAll('[data-set-status]').forEach((button) => {
  button.addEventListener('click', () => updateStatus(selectedOrderId, button.dataset.setStatus));
});
document.querySelector('#cancel-order').addEventListener('click', () => updateStatus(selectedOrderId, 'Canceled'));

renderFilters();
renderOrders();
renderDetails();
