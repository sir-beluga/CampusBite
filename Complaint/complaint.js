
const orders = [
  { id: "#1021", items: "2x Chicken Burger, 1x Iced Tea", total: 850 },
  { id: "#1012", items: "3x Samosa, 1x Iced Tea", total: 390 },
  { id: "#1010", items: "1x Chicken Burger", total: 350 },
  { id: "#1004", items: "1x Veg Fried Rice", total: 400 },
];

const categories = [
  "Food quality",
  "Wrong item received",
  "Order delay",
  "Missing item",
  "Payment / wallet issue",
  "Other",
];

const MAX_FILE_MB = 5;


const form = document.getElementById("complaintForm");
const orderSelect = document.getElementById("order");
const categorySelect = document.getElementById("category");
const subjectInput = document.getElementById("subject");
const descriptionInput = document.getElementById("description");
const photoInput = document.getElementById("photo");
const uploadBox = document.getElementById("uploadBox");
const uploadText = document.getElementById("uploadText");
const preview = document.getElementById("preview");
const toast = document.getElementById("toast");



function fillSelects() {
  orderSelect.innerHTML =
    `<option value="" disabled selected>Select an order</option>` +
    orders
      .map((o) => `<option value="${o.id}">${o.id} - ${o.items} - Rs ${o.total}</option>`)
      .join("");

  categorySelect.innerHTML =
    `<option value="" disabled selected>Select a category</option>` +
    categories.map((c) => `<option value="${c}">${c}</option>`).join("");


    
  const wanted = new URLSearchParams(window.location.search).get("order");
  if (wanted) orderSelect.value = "#" + wanted;
}



function setError(input, message) {
  const field = input.closest(".field");
  const error = field.querySelector(".error");
  if (message) {
    field.classList.add("invalid");
    error.textContent = message;
  } else {
    field.classList.remove("invalid");
    error.textContent = "";
  }
  return !message;
}

function validate() {
  const results = [
    setError(orderSelect, orderSelect.value ? "" : "Select the order this complaint is about."),
    setError(categorySelect, categorySelect.value ? "" : "Select a category."),
    setError(subjectInput, subjectInput.value.trim().length >= 3 ? "" : "Enter a subject (at least 3 characters)."),
    setError(descriptionInput, descriptionInput.value.trim().length >= 10 ? "" : "Describe the problem (at least 10 characters)."),
  ];
  return results.every(Boolean);
}



[orderSelect, categorySelect, subjectInput, descriptionInput].forEach((el) => {
  el.addEventListener("input", () => el.closest(".field").classList.remove("invalid"));
});



function showFile(file) {
  if (!file) return resetPhoto();

  if (!file.type.startsWith("image/")) {
    resetPhoto();
    return setError(photoInput, "Choose an image file.");
  }
  if (file.size > MAX_FILE_MB * 1024 * 1024) {
    resetPhoto();
    return setError(photoInput, `Image must be smaller than ${MAX_FILE_MB} MB.`);
  }

  setError(photoInput, "");
  preview.src = URL.createObjectURL(file);
  preview.hidden = false;
  uploadText.textContent = file.name + " (click to change)";
  uploadBox.classList.add("has-file");
}

function resetPhoto() {
  photoInput.value = "";
  preview.hidden = true;
  preview.removeAttribute("src");
  uploadText.textContent = "Click to upload an image";
  uploadBox.classList.remove("has-file");
}

uploadBox.addEventListener("click", () => photoInput.click());
uploadBox.addEventListener("keydown", (e) => {
  if (e.key === "Enter" || e.key === " ") {
    e.preventDefault();
    photoInput.click();
  }
});
photoInput.addEventListener("change", () => showFile(photoInput.files[0]));


["dragenter", "dragover"].forEach((evt) =>
  uploadBox.addEventListener(evt, (e) => {
    e.preventDefault();
    uploadBox.classList.add("dragover");
  })
);
["dragleave", "drop"].forEach((evt) =>
  uploadBox.addEventListener(evt, (e) => {
    e.preventDefault();
    uploadBox.classList.remove("dragover");
  })
);
uploadBox.addEventListener("drop", (e) => {
  const file = e.dataTransfer.files[0];
  if (file) {
    const dt = new DataTransfer();
    dt.items.add(file);
    photoInput.files = dt.files;
    showFile(file);
  }
});


function showToast(message) {
  toast.textContent = message;
  toast.classList.add("show");
  setTimeout(() => toast.classList.remove("show"), 2200);
}


form.addEventListener("submit", (e) => {
  e.preventDefault();
  if (!validate()) return;

  const complaint = {
    order: orderSelect.value,
    category: categorySelect.value,
    subject: subjectInput.value.trim(),
    description: descriptionInput.value.trim(),
    photo: photoInput.files[0] ? photoInput.files[0].name : null,
  };


  console.log("Complaint submitted:", complaint);

  showToast("Complaint submitted");
  setTimeout(() => {
    window.location.href = "complaint-tracking.html";
  }, 1200);
});

document.getElementById("cancelBtn").addEventListener("click", () => {
  window.location.href = "dashboard.html";
});

document.getElementById("logoutLink").addEventListener("click", (e) => {
  if (!confirm("Are you sure you want to log out?")) e.preventDefault();
});

fillSelects();