const orders = [
  { id: '1021', items: '2 items', pickup: '12:30 PM', status: 'Pending' },
  { id: '1020', items: '1 item', pickup: '12:20 PM', status: 'Preparing' },
  { id: '1019', items: '3 items', pickup: '12:15 PM', status: 'Ready for Pickup' },
  { id: '1018', items: '2 items', pickup: '12:10 PM', status: 'Pending' }
];

const menuItems = [
  { name: 'Chicken Burger', available: true },
  { name: 'Veg Fried Rice', available: true },
  { name: 'Iced Tea', available: false },
  { name: 'Samosa', available: true }
];

const statusClass = {
  Pending: 'status-pending',
  Preparing: 'status-preparing',
  'Ready for Pickup': 'status-ready'
};

const tableBody = document.querySelector('#orders-body');
const availabilityList = document.querySelector('#availability-list');
const toast = document.querySelector('#toast');

function renderOrders() {
  tableBody.replaceChildren();
  orders.forEach((order) => {
    const row = document.createElement('tr');
    const action = order.status === 'Pending' ? 'Accept' : order.status === 'Preparing' ? 'Ready' : 'Done';
    const nextStatus = order.status === 'Pending' ? 'Preparing' : order.status === 'Preparing' ? 'Ready for Pickup' : 'Completed';
    const isPrimary = order.status === 'Pending';
    row.innerHTML = `
      <td class="order-id">#${order.id}</td>
      <td>${order.items}</td>
      <td>${order.pickup}</td>
      <td><span class="status ${statusClass[order.status] || 'status-ready'}">${order.status}</span></td>
      <td><button class="action-btn${isPrimary ? ' primary' : ''}" type="button" data-order="${order.id}" data-next="${nextStatus}">${action}</button></td>`;
    tableBody.append(row);
  });
}

function renderMenu() {
  availabilityList.replaceChildren();
  menuItems.forEach((item) => {
    const entry = document.createElement('div');
    entry.className = 'availability-item';
    const name = document.createElement('strong');
    name.textContent = item.name;
    const control = document.createElement('div');
    control.className = 'availability-control';
    const toggle = document.createElement('button');
    toggle.className = 'switch';
    toggle.type = 'button';
    toggle.setAttribute('role', 'switch');
    toggle.setAttribute('aria-checked', String(item.available));
    toggle.setAttribute('aria-label', `${item.name} availability`);
    const label = document.createElement('span');
    label.textContent = item.available ? 'Available' : 'Unavailable';
    toggle.addEventListener('click', () => {
      item.available = !item.available;
      toggle.setAttribute('aria-checked', String(item.available));
      label.textContent = item.available ? 'Available' : 'Unavailable';
      showToast(`${item.name} marked ${label.textContent.toLowerCase()}`);
    });
    control.append(toggle, label);
    entry.append(name, control);
    availabilityList.append(entry);
  });
}

function showToast(message) {
  toast.textContent = message;
  toast.classList.add('show');
  window.clearTimeout(showToast.timer);
  showToast.timer = window.setTimeout(() => toast.classList.remove('show'), 2200);
}

tableBody.addEventListener('click', (event) => {
  const button = event.target.closest('button[data-order]');
  if (!button) return;
  const order = orders.find((item) => item.id === button.dataset.order);
  if (!order) return;
  order.status = button.dataset.next;
  renderOrders();
  showToast(`Order #${order.id} marked ${order.status.toLowerCase()}`);
});

renderOrders();
renderMenu();
