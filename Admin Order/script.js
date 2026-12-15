const orders = [
  { id: '1021', student: 'Student A', canteen: 'Main Canteen', items: '2 items', total: 850, status: 'Preparing', pickup: '12:30 PM', details: 'Chicken momo, iced tea' },
  { id: '1020', student: 'Student B', canteen: 'Main Canteen', items: '1 item', total: 400, status: 'Preparing', pickup: '12:20 PM', details: 'Veg chow mein' },
  { id: '1019', student: 'Student C', canteen: 'Main Canteen', items: '3 items', total: 240, status: 'Ready for Pickup', pickup: '12:15 PM', details: 'Samosa, milk tea, cookie' },
  { id: '1018', student: 'Student D', canteen: 'Cafe Corner', items: '2 items', total: 520, status: 'Pending', pickup: '12:10 PM', details: 'Chicken sandwich, coffee' },
  { id: '1017', student: 'Student E', canteen: 'Main Canteen', items: '1 item', total: 800, status: 'Completed', pickup: '12:00 PM', details: 'Chicken thali' },
  { id: '1016', student: 'Student F', canteen: 'Cafe Corner', items: '1 item', total: 180, status: 'Completed', pickup: '11:45 AM', details: 'Cold coffee' },
  { id: '1015', student: 'Student G', canteen: 'Main Canteen', items: '2 items', total: 470, status: 'Canceled', pickup: '11:30 AM', details: 'Veg burger, lemonade' }
];

let currentFilter = 'All';
const tableBody = document.querySelector('#orders-body');
const searchInput = document.querySelector('#search');
const emptyState = document.querySelector('#empty-state');
const dialog = document.querySelector('#order-dialog');
const toast = document.querySelector('#toast');

function statusClass(status) {
  return {
    Pending: 'status-pending',
    Preparing: 'status-preparing',
    'Ready for Pickup': 'status-ready',
    Completed: 'status-completed',
    Canceled: 'status-canceled'
  }[status];
}

function renderOrders() {
  const query = searchInput.value.trim().replace(/^#/, '').toLowerCase();
  const visibleOrders = orders.filter((order) => {
    const matchesStatus = currentFilter === 'All' || order.status === currentFilter;
    const matchesQuery = !query || order.id.toLowerCase().includes(query);
    return matchesStatus && matchesQuery;
  });

  tableBody.replaceChildren();
  visibleOrders.forEach((order) => {
    const row = document.createElement('tr');
    row.innerHTML = `
      <td class="order-id">#${order.id}</td>
      <td>${order.student}</td>
      <td>${order.canteen}</td>
      <td>${order.items}</td>
      <td class="total">Rs ${order.total.toLocaleString('en-IN')}</td>
      <td><span class="status ${statusClass(order.status)}">${order.status}</span></td>
      <td>${order.pickup}</td>
      <td><div class="actions"><button class="action-btn" type="button" data-action="view" data-id="${order.id}">View</button>${!['Completed', 'Canceled'].includes(order.status) ? `<button class="action-btn cancel" type="button" data-action="cancel" data-id="${order.id}">Cancel</button>` : ''}</div></td>`;
    tableBody.append(row);
  });
  emptyState.hidden = visibleOrders.length > 0;
}

function showToast(message) {
  toast.textContent = message;
  toast.classList.add('show');
  window.clearTimeout(showToast.timer);
  showToast.timer = window.setTimeout(() => toast.classList.remove('show'), 2300);
}

function showOrderDetails(order) {
  document.querySelector('#dialog-title').textContent = `Order #${order.id}`;
  const details = [
    ['Student', order.student], ['Canteen', order.canteen], ['Items', order.details],
    ['Total', `Rs ${order.total.toLocaleString('en-IN')}`], ['Status', order.status], ['Pickup time', order.pickup]
  ];
  const list = document.createElement('dl');
  list.className = 'detail-list';
  details.forEach(([label, value]) => {
    const row = document.createElement('div');
    row.className = 'detail-row';
    const term = document.createElement('dt');
    const description = document.createElement('dd');
    term.textContent = label;
    description.textContent = value;
    row.append(term, description);
    list.append(row);
  });
  document.querySelector('#dialog-content').replaceChildren(list);
  dialog.showModal();
}

document.querySelectorAll('.filter').forEach((button) => {
  button.addEventListener('click', () => {
    currentFilter = button.dataset.status;
    document.querySelectorAll('.filter').forEach((filterButton) => {
      const active = filterButton === button;
      filterButton.classList.toggle('active', active);
      filterButton.setAttribute('aria-pressed', String(active));
    });
    renderOrders();
  });
});

searchInput.addEventListener('input', renderOrders);
tableBody.addEventListener('click', (event) => {
  const button = event.target.closest('button[data-action]');
  if (!button) return;
  const order = orders.find((item) => item.id === button.dataset.id);
  if (!order) return;
  if (button.dataset.action === 'view') showOrderDetails(order);
  if (button.dataset.action === 'cancel') {
    order.status = 'Canceled';
    renderOrders();
    showToast(`Order #${order.id} canceled`);
  }
});

document.querySelector('#dialog-done').addEventListener('click', () => dialog.close());
renderOrders();
