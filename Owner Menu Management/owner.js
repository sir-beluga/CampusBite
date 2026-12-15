const sidebar = document.querySelector("#sidebar");
const menuToggle = document.querySelector("#menuToggle");
const itemsBody = document.querySelector("#itemsBody");
const itemForm = document.querySelector("#itemForm");
const searchInput = document.querySelector("#searchInput");
const emptyState = document.querySelector("#emptyState");
const imageInput = document.querySelector("#itemImage");
const imagePreview = document.querySelector("#imagePreview");
const imageUpload = document.querySelector(".image-upload");
const toast = document.querySelector("#toast");
let toastTimer;
let nextId = 5;
let currentImage = "";

const items = [
  { id: 1, name: "Chicken Burger", category: "Snacks", price: 350, available: true, image: "" },
  { id: 2, name: "Veg Fried Rice", category: "Meals", price: 400, available: true, image: "" },
  { id: 3, name: "Iced Tea", category: "Drinks", price: 150, available: false, image: "" },
  { id: 4, name: "Samosa", category: "Snacks", price: 80, available: true, image: "" }
];

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("show"), 2600);
}

function formatPrice(price) {
  return `Rs ${Number(price).toLocaleString("en-IN", { maximumFractionDigits: 2 })}`;
}

function makeCell(className, text) {
  const cell = document.createElement("td");
  if (className) cell.className = className;
  cell.textContent = text;
  return cell;
}

function renderItems() {
  const query = searchInput.value.trim().toLowerCase();
  const filtered = items.filter((item) => `${item.name} ${item.category}`.toLowerCase().includes(query));
  itemsBody.replaceChildren();
  filtered.forEach((item) => {
    const row = document.createElement("tr");
    row.dataset.id = String(item.id);

    const imageCell = document.createElement("td");
    if (item.image) {
      const image = document.createElement("img");
      image.className = "item-image";
      image.src = item.image;
      image.alt = `${item.name}`;
      imageCell.append(image);
    } else {
      const placeholder = document.createElement("span");
      placeholder.className = "placeholder-icon item-image";
      placeholder.setAttribute("aria-label", "No image");
      imageCell.append(placeholder);
    }

    row.append(imageCell, makeCell("item-name", item.name), makeCell("item-category", item.category), makeCell("item-price", formatPrice(item.price)));

    const availableCell = document.createElement("td");
    const switchLabel = document.createElement("label");
    switchLabel.className = "switch";
    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.checked = item.available;
    checkbox.setAttribute("aria-label", `${item.name} available`);
    checkbox.addEventListener("change", () => {
      item.available = checkbox.checked;
      showToast(`${item.name} marked ${item.available ? "available" : "unavailable"}.`);
    });
    const track = document.createElement("span");
    track.className = "switch-track";
    track.setAttribute("aria-hidden", "true");
    switchLabel.append(checkbox, track);
    availableCell.append(switchLabel);
    row.append(availableCell);

    const actions = document.createElement("td");
    actions.className = "actions";
    const editButton = document.createElement("button");
    editButton.type = "button";
    editButton.className = "button edit-button";
    editButton.textContent = "Edit";
    editButton.addEventListener("click", () => editItem(item.id));
    const removeButton = document.createElement("button");
    removeButton.type = "button";
    removeButton.className = "button remove-button";
    removeButton.textContent = "Remove";
    removeButton.addEventListener("click", () => removeItem(item.id));
    actions.append(editButton, removeButton);
    row.append(actions);
    itemsBody.append(row);
  });
  emptyState.hidden = filtered.length > 0;
}

function resetForm() {
  itemForm.reset();
  document.querySelector("#itemId").value = "";
  document.querySelector("#editorTitle").textContent = "Add / Edit item";
  document.querySelector("#itemAvailable").checked = true;
  currentImage = "";
  imageInput.value = "";
  imagePreview.removeAttribute("src");
  imageUpload.classList.remove("has-image");
}

function editItem(id) {
  const item = items.find((entry) => entry.id === id);
  if (!item) return;
  document.querySelector("#itemId").value = String(item.id);
  document.querySelector("#itemName").value = item.name;
  document.querySelector("#itemCategory").value = item.category;
  document.querySelector("#itemPrice").value = String(item.price);
  document.querySelector("#itemAvailable").checked = item.available;
  document.querySelector("#editorTitle").textContent = "Edit item";
  currentImage = item.image;
  if (currentImage) {
    imagePreview.src = currentImage;
    imageUpload.classList.add("has-image");
  } else {
    imagePreview.removeAttribute("src");
    imageUpload.classList.remove("has-image");
  }
  document.querySelector("#editorCard").scrollIntoView({ behavior: "smooth", block: "start" });
  document.querySelector("#itemName").focus({ preventScroll: true });
}

function removeItem(id) {
  const index = items.findIndex((entry) => entry.id === id);
  if (index === -1) return;
  const [removed] = items.splice(index, 1);
  if (Number(document.querySelector("#itemId").value) === id) resetForm();
  renderItems();
  showToast(`${removed.name} removed from the menu.`);
}

menuToggle.addEventListener("click", () => {
  const open = sidebar.classList.toggle("open");
  menuToggle.setAttribute("aria-expanded", String(open));
});

document.querySelectorAll(".nav-link").forEach((link) => {
  link.addEventListener("click", (event) => {
    if (link.getAttribute("href").startsWith("#")) {
      event.preventDefault();
      showToast(`${link.textContent.trim()} is coming soon.`);
    }
    sidebar.classList.remove("open");
    menuToggle.setAttribute("aria-expanded", "false");
  });
});

document.querySelector("#logoutLink").addEventListener("click", (event) => {
  event.preventDefault();
  showToast("You are signed out of this demo.");
});

searchInput.addEventListener("input", renderItems);
document.querySelector("#addItemButton").addEventListener("click", () => {
  resetForm();
  document.querySelector("#editorCard").scrollIntoView({ behavior: "smooth", block: "start" });
  document.querySelector("#itemName").focus({ preventScroll: true });
});
document.querySelector("#cancelButton").addEventListener("click", () => {
  resetForm();
  showToast("Changes cancelled.");
});

imageInput.addEventListener("change", () => {
  const file = imageInput.files?.[0];
  if (!file) return;
  if (!file.type.startsWith("image/")) {
    imageInput.value = "";
    showToast("Choose an image file.");
    return;
  }
  const reader = new FileReader();
  reader.addEventListener("load", () => {
    currentImage = String(reader.result);
    imagePreview.src = currentImage;
    imageUpload.classList.add("has-image");
  });
  reader.readAsDataURL(file);
});

itemForm.addEventListener("submit", (event) => {
  event.preventDefault();
  if (!itemForm.reportValidity()) return;
  const id = Number(document.querySelector("#itemId").value);
  const item = {
    id: id || nextId++,
    name: document.querySelector("#itemName").value.trim(),
    category: document.querySelector("#itemCategory").value.trim(),
    price: Number(document.querySelector("#itemPrice").value),
    available: document.querySelector("#itemAvailable").checked,
    image: currentImage
  };
  const existingIndex = items.findIndex((entry) => entry.id === id);
  if (existingIndex >= 0) items[existingIndex] = item;
  else items.push(item);
  resetForm();
  renderItems();
  showToast(id ? "Menu item updated." : "Menu item added.");
});

renderItems();
