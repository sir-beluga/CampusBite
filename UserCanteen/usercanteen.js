(() => {
  // Sample data (replace with your backend / API data)
  let users = [
    { id: 1, name: "Student A",    email: "a@mail.com",    role: "Student", blocked: false },
    { id: 2, name: "Student B",    email: "b@mail.com",    role: "Student", blocked: false },
    { id: 3, name: "Owner - Main", email: "main@mail.com", role: "Owner",   blocked: false },
    { id: 4, name: "Owner - Cafe", email: "cafe@mail.com", role: "Owner",   blocked: true  },
    { id: 5, name: "Student xyz",  email: "c@mail.com",    role: "Student", blocked: false },
  ];
  let currentFilter = "all";

  const tbody = document.getElementById("userTableBody");
  const pills = document.querySelectorAll(".pill");
  const formCard = document.getElementById("ownerForm");
  const form = document.getElementById("addOwnerForm");
  const errorBox = document.getElementById("formError");

  const pad = (n) => String(n).padStart(2, "0");
  const esc = (s) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  function render() {
    const list = users.filter((u) => currentFilter === "all" || u.role === currentFilter);
    if (!list.length) {
      tbody.innerHTML = '<tr><td colspan="6" class="empty">No users found.</td></tr>';
      return;
    }
    tbody.innerHTML = list.map((u) => `
      <tr>
        <td>${pad(u.id)}</td>
        <td>${esc(u.name)}</td>
        <td>${esc(u.email)}</td>
        <td>${u.role}</td>
        <td><span class="badge ${u.blocked ? "blocked" : "active"}">${u.blocked ? "Blocked" : "Active"}</span></td>
        <td>
          <div class="actions">
            <button class="btn btn-sm" data-action="edit" data-id="${u.id}">Edit</button>
            <button class="btn btn-sm ${u.blocked ? "btn-primary" : ""}" data-action="toggle" data-id="${u.id}">
              ${u.blocked ? "Unblock" : "Block"}
            </button>
          </div>
        </td>
      </tr>`).join("");
  }

  // Filter tabs
  pills.forEach((pill) => {
    pill.addEventListener("click", () => {
      pills.forEach((p) => p.classList.remove("active"));
      pill.classList.add("active");
      currentFilter = pill.dataset.filter;
      render();
    });
  });

  // Edit / Block / Unblock
  tbody.addEventListener("click", (e) => {
    const btn = e.target.closest("button[data-action]");
    if (!btn) return;
    const user = users.find((u) => u.id === Number(btn.dataset.id));
    if (!user) return;

    if (btn.dataset.action === "toggle") {
      user.blocked = !user.blocked;
      render();
    } else if (btn.dataset.action === "edit") {
      const name = prompt("Edit name:", user.name);
      if (name && name.trim()) user.name = name.trim();
      const email = prompt("Edit email:", user.email);
      if (email && email.trim()) user.email = email.trim();
      render();
    }
  });

  // Show / hide add-owner form
  function showForm() {
    formCard.hidden = false;
    formCard.scrollIntoView({ behavior: "smooth", block: "start" });
    document.getElementById("ownerName").focus({ preventScroll: true });
  }
  function hideForm() {
    form.reset();
    errorBox.textContent = "";
    form.querySelectorAll("input").forEach((i) => i.classList.remove("invalid"));
    formCard.hidden = true;
  }
  document.getElementById("addOwnerBtn").addEventListener("click", showForm);
  document.getElementById("cancelBtn").addEventListener("click", hideForm);

  // Create owner
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const fields = ["ownerName", "ownerEmail", "canteenName", "tempPassword"].map((id) => document.getElementById(id));
    fields.forEach((f) => f.classList.toggle("invalid", !f.value.trim()));
    const [name, email, canteen, pass] = fields.map((f) => f.value.trim());

    if (!name || !email || !canteen || !pass) {
      errorBox.textContent = "Fill in all fields to create the owner.";
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      errorBox.textContent = "Enter a valid email address.";
      fields[1].classList.add("invalid");
      return;
    }
    if (users.some((u) => u.email.toLowerCase() === email.toLowerCase())) {
      errorBox.textContent = "A user with this email already exists.";
      fields[1].classList.add("invalid");
      return;
    }
    if (pass.length < 6) {
      errorBox.textContent = "Temporary password must be at least 6 characters.";
      fields[3].classList.add("invalid");
      return;
    }

    users.push({
      id: Math.max(0, ...users.map((u) => u.id)) + 1,
      name, email, role: "Owner", blocked: false, canteen,
    });
    hideForm();
    render();
  });

  render();
})();