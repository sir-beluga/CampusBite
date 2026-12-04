const itemsPerPage = 6;
const starterItems = [
  {
    id: 1,
    name: "Chicken Burger",
    canteen: "Main Canteen",
    category: "Snacks",
    price: 350,
    status: "Available",
  },
  {
    id: 2,
    name: "Veg Fried Rice",
    canteen: "Main Canteen",
    category: "Meals",
    price: 400,
    status: "Available",
  },
  {
    id: 3,
    name: "Iced Tea",
    canteen: "Main Canteen",
    category: "Drinks",
    price: 150,
    status: "Hidden",
  },
  {
    id: 4,
    name: "Samosa",
    canteen: "Main Canteen",
    category: "Snacks",
    price: 80,
    status: "Available",
  },
  {
    id: 5,
    name: "Cappuccino",
    canteen: "Cafe Corner",
    category: "Drinks",
    price: 180,
    status: "Available",
  },
  {
    id: 6,
    name: "Chocolate Cake",
    canteen: "Cafe Corner",
    category: "Snacks",
    price: 220,
    status: "Hidden",
  },
];

const extraItems = [
  ["Paneer Wrap", "Green Garden", "Meals", 280],
  ["Masala Dosa", "Main Canteen", "Meals", 240],
  ["Cold Coffee", "Cafe Corner", "Drinks", 200],
  ["French Fries", "Main Canteen", "Snacks", 130],
  ["Mango Lassi", "Green Garden", "Drinks", 170],
  ["Brownie", "Cafe Corner", "Desserts", 160],
  ["Veg Sandwich", "Green Garden", "Snacks", 190],
  ["Chicken Biryani", "Main Canteen", "Meals", 450],
  ["Lemonade", "Cafe Corner", "Drinks", 120],
  ["Fruit Bowl", "Green Garden", "Desserts", 210],
  ["Onion Rings", "Main Canteen", "Snacks", 140],
  ["Pasta Alfredo", "Cafe Corner", "Meals", 360],
];

const items = [...starterItems];
for (let index = 0; index < 42; index += 1) {
  const [name, canteen, category, price] =
    extraItems[index % extraItems.length];
  items.push({
    id: index + starterItems.length + 1,
    name:
      index < extraItems.length
        ? name
        : `${name} ${Math.floor(index / extraItems.length) + 1}`,
    canteen,
    category,
    price,
    status: index % 4 === 2 ? "Hidden" : "Available",
  });
}

const itemList = document.querySelector("#items-list");
const canteenFilter = document.querySelector("#canteen-filter");
const categoryFilter = document.querySelector("#category-filter");
const searchInput = document.querySelector("#item-search");
const emptyState = document.querySelector("#empty-state");
const resultCount = document.querySelector("#result-count");
const pageIndicator = document.querySelector("#page-indicator");
const previousButton = document.querySelector("#previous-page");
const nextButton = document.querySelector("#next-page");
const itemDialog = document.querySelector("#item-dialog");
const removeDialog = document.querySelector("#remove-dialog");
const confirmRemoveButton = document.querySelector("#confirm-remove");
let currentPage = 1;
let selectedItemId = null;

function getFilteredItems() {
  const query = searchInput.value.trim().toLowerCase();
  return items.filter((item) => {
    const matchesCanteen =
      canteenFilter.value === "all" || item.canteen === canteenFilter.value;
    const matchesCategory =
      categoryFilter.value === "all" || item.category === categoryFilter.value;
    const matchesQuery =
      `${item.name} ${item.canteen} ${item.category} ${item.status}`
        .toLowerCase()
        .includes(query);
    return matchesCanteen && matchesCategory && matchesQuery;
  });
}

function createItemRow(item) {
  const row = document.createElement("tr");
  const statusClass =
    item.status === "Available" ? "status-available" : "status-hidden";
  row.innerHTML = `
    <td><span class="item-thumb" aria-label="No image available for ${item.name}" role="img"></span></td>
    <td class="item-name"></td>
    <td></td>
    <td></td>
    <td class="price-cell"></td>
    <td><span class="status-pill ${statusClass}">${item.status}</span></td>
    <td><div class="action-group"><button class="row-action" type="button" data-action="view">View</button><button class="row-action remove-action" type="button" data-action="remove">Remove</button></div></td>
  `;
  row.dataset.itemId = item.id;
  row.querySelector(".item-name").textContent = item.name;
  row.children[2].textContent = item.canteen;
  row.children[3].textContent = item.category;
  row.querySelector(".price-cell").textContent = `Rs ${item.price}`;
  return row;
}

function renderItems() {
  const filteredItems = getFilteredItems();
  const pageCount = Math.max(1, Math.ceil(filteredItems.length / itemsPerPage));
  currentPage = Math.min(currentPage, pageCount);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const visibleItems = filteredItems.slice(
    startIndex,
    startIndex + itemsPerPage,
  );

  itemList.replaceChildren(...visibleItems.map(createItemRow));
  emptyState.hidden = filteredItems.length > 0;
  resultCount.textContent = filteredItems.length
    ? `Showing ${startIndex + 1}-${startIndex + visibleItems.length} of ${filteredItems.length} items`
    : "Showing 0 items";
  pageIndicator.textContent = currentPage;
  pageIndicator.setAttribute(
    "aria-label",
    `Page ${currentPage} of ${pageCount}`,
  );
  previousButton.disabled = currentPage === 1;
  nextButton.disabled = currentPage === pageCount;
}

function renderItemDetails(item) {
  document.querySelector("#dialog-title").textContent = item.name;
  const details = [
    ["Canteen", item.canteen],
    ["Category", item.category],
    ["Price", `Rs ${item.price}`],
    ["Status", item.status],
    ["Item ID", `MI-${String(item.id).padStart(4, "0")}`],
  ];
  const detailList = document.querySelector("#dialog-details");
  detailList.replaceChildren(
    ...details.map(([label, value]) => {
      const row = document.createElement("div");
      row.className = "detail-row";
      const term = document.createElement("dt");
      const description = document.createElement("dd");
      term.textContent = label;
      description.textContent = value;
      row.append(term, description);
      return row;
    }),
  );
}

function resetPageAndRender() {
  currentPage = 1;
  renderItems();
}

document.querySelector("#items-list").addEventListener("click", (event) => {
  const actionButton = event.target.closest("[data-action]");
  if (!actionButton) return;

  selectedItemId = Number(actionButton.closest("tr").dataset.itemId);
  const selectedItem = items.find((item) => item.id === selectedItemId);
  if (actionButton.dataset.action === "view") {
    renderItemDetails(selectedItem);
    itemDialog.showModal();
    return;
  }

  document.querySelector("#remove-description").textContent =
    `“${selectedItem.name}” will be removed from the menu catalog.`;
  removeDialog.showModal();
});

document
  .querySelector(".dialog-close")
  .addEventListener("click", () => itemDialog.close());
itemDialog.addEventListener("click", (event) => {
  if (event.target === itemDialog) itemDialog.close();
});
removeDialog.addEventListener("click", (event) => {
  if (event.target === removeDialog) removeDialog.close("cancel");
});
confirmRemoveButton.addEventListener("click", (event) => {
  event.preventDefault();
  const itemIndex = items.findIndex((item) => item.id === selectedItemId);
  if (itemIndex !== -1) items.splice(itemIndex, 1);
  removeDialog.close("remove");
  renderItems();
});

canteenFilter.addEventListener("change", resetPageAndRender);
categoryFilter.addEventListener("change", resetPageAndRender);
searchInput.addEventListener("input", resetPageAndRender);
previousButton.addEventListener("click", () => {
  if (currentPage > 1) {
    currentPage -= 1;
    renderItems();
  }
});
nextButton.addEventListener("click", () => {
  const pageCount = Math.ceil(getFilteredItems().length / itemsPerPage);
  if (currentPage < pageCount) {
    currentPage += 1;
    renderItems();
  }
});

renderItems();
