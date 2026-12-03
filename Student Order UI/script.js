const filterButtons = document.querySelectorAll(".filter-tab");
const searchInput = document.querySelector("#order-search");
const orderRows = [...document.querySelectorAll("#orders-list tr")];
const emptyState = document.querySelector("#empty-state");
const resultCount = document.querySelector("#result-count");
const orderDialog = document.querySelector("#order-dialog");
const dialogTitle = document.querySelector("#dialog-title");
const dialogEyebrow = document.querySelector("#dialog-eyebrow");
const dialogContent = document.querySelector("#dialog-content");
let activeFilter = "all";

const statusNames = {
  active: "Preparing",
  completed: "Completed",
  canceled: "Canceled",
};

function updateCounts() {
  const counts = {
    all: orderRows.length,
    active: orderRows.filter((row) => row.dataset.status === "active").length,
    completed: orderRows.filter((row) => row.dataset.status === "completed")
      .length,
    canceled: orderRows.filter((row) => row.dataset.status === "canceled")
      .length,
  };

  Object.entries(counts).forEach(([status, count]) => {
    document.querySelector(`[data-count="${status}"]`).textContent = count;
  });
}

function filterOrders() {
  const query = searchInput.value.trim().replace(/^#/, "").toLowerCase();
  let visibleCount = 0;

  orderRows.forEach((row) => {
    const matchesStatus =
      activeFilter === "all" || row.dataset.status === activeFilter;
    const matchesSearch = row.dataset.order.includes(query);
    const isVisible = matchesStatus && matchesSearch;
    row.hidden = !isVisible;
    visibleCount += Number(isVisible);
  });

  emptyState.hidden = visibleCount > 0;
  resultCount.textContent =
    visibleCount === orderRows.length
      ? ""
      : `${visibleCount} ${visibleCount === 1 ? "order" : "orders"} found`;
}

filterButtons.forEach((button) => {
  button.addEventListener("click", () => {
    activeFilter = button.dataset.filter;
    filterButtons.forEach((tab) => {
      const isSelected = tab === button;
      tab.classList.toggle("is-selected", isSelected);
      tab.setAttribute("aria-pressed", String(isSelected));
    });
    filterOrders();
  });
});

searchInput.addEventListener("input", filterOrders);

function renderOrderDialog(row, isTracking) {
  const orderNumber = row.dataset.order;
  const status = row.dataset.status;
  const orderStatus = statusNames[status];

  dialogEyebrow.textContent = isTracking
    ? "Live order status"
    : "Order details";
  dialogTitle.textContent = `Order #${orderNumber}`;

  if (isTracking) {
    dialogContent.innerHTML = `
      <ol class="tracking-list" aria-label="Order progress">
        <li class="tracking-step is-done"><span class="tracking-marker"></span>Order placed</li>
        <li class="tracking-step is-done"><span class="tracking-marker"></span>Preparing your order</li>
        <li class="tracking-step"><span class="tracking-marker"></span>Ready for pickup</li>
      </ol>
      <dl class="detail-list">
        <div class="detail-row"><dt>Pickup time</dt><dd>${row.dataset.pickup}</dd></div>
        <div class="detail-row"><dt>Pickup location</dt><dd>CampusBite Counter</dd></div>
      </dl>
    `;
    return;
  }

  dialogContent.innerHTML = `
    <dl class="detail-list">
      <div class="detail-row"><dt>Items</dt><dd>${row.dataset.items}</dd></div>
      <div class="detail-row"><dt>Total</dt><dd>${row.dataset.total}</dd></div>
      <div class="detail-row"><dt>Pickup time</dt><dd>${row.dataset.pickup}</dd></div>
      <div class="detail-row"><dt>Status</dt><dd>${orderStatus}</dd></div>
      <div class="detail-row"><dt>Order date</dt><dd>${row.dataset.date}</dd></div>
    </dl>
  `;
}

document.querySelector("#orders-list").addEventListener("click", (event) => {
  const actionButton = event.target.closest("[data-action]");
  if (!actionButton) return;

  const row = actionButton.closest("tr");
  const isTracking = actionButton.dataset.action === "track";
  renderOrderDialog(row, isTracking);
  orderDialog.showModal();
});

document.querySelector(".dialog-close").addEventListener("click", () => {
  orderDialog.close();
});

orderDialog.addEventListener("click", (event) => {
  if (event.target === orderDialog) orderDialog.close();
});

updateCounts();
filterOrders();
