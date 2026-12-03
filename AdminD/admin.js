const sidebar = document.querySelector("#sidebar");
const menuToggle = document.querySelector("#menuToggle");
const toast = document.querySelector("#toast");
const ownerDialog = document.querySelector("#ownerDialog");
const ownerForm = document.querySelector("#ownerForm");
let toastTimer;

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("show"), 2800);
}

menuToggle.addEventListener("click", () => {
  const isOpen = sidebar.classList.toggle("open");
  menuToggle.setAttribute("aria-expanded", String(isOpen));
});

document.querySelectorAll(".nav-link").forEach((link) => {
  link.addEventListener("click", () => {
    document.querySelectorAll(".nav-link").forEach((item) => {
      item.classList.remove("active");
      item.removeAttribute("aria-current");
    });
    link.classList.add("active");
    link.setAttribute("aria-current", "page");
    sidebar.classList.remove("open");
    menuToggle.setAttribute("aria-expanded", "false");

    if (link.getAttribute("href") !== "Admin.html") {
      showToast(`${link.textContent.trim()} is coming soon.`);
    }
  });
});

document.querySelector("#addOwnerButton").addEventListener("click", () => {
  ownerDialog.showModal();
  document.querySelector("#ownerName").focus();
});

document.querySelector("#cancelOwnerButton").addEventListener("click", () => {
  ownerDialog.close();
});

ownerForm.addEventListener("submit", (event) => {
  event.preventDefault();

  if (!ownerForm.reportValidity()) {
    return;
  }

  ownerForm.reset();
  ownerDialog.close();
  showToast("Canteen owner added (demo).");
});

document.querySelector("#manageUsersButton").addEventListener("click", () => {
  showToast("User management is coming soon.");
});

document.querySelector("#viewReportsButton").addEventListener("click", () => {
  showToast("Reports are coming soon.");
});

document.querySelector("#logoutLink").addEventListener("click", (event) => {
  event.preventDefault();
  showToast("You are signed out of this demo.");
});
