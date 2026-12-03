// ---------- Floating food background ----------
const foods = ["🍕", "🍔", "🍟", "🌮", "🍩", "☕", "🥪", "🍜", "🥗", "🧁", "🍣", "🌯"];
const bg = document.getElementById("foodBg");

for (let i = 0; i < 22; i++) {
  const el = document.createElement("span");
  el.className = "food";
  el.textContent = foods[i % foods.length];
  el.style.left = Math.random() * 96 + "%";
  el.style.fontSize = 22 + Math.random() * 30 + "px";
  el.style.animationDuration = 14 + Math.random() * 16 + "s";
  el.style.animationDelay = -Math.random() * 30 + "s";
  // spread them out if animation is disabled (reduced motion)
  el.style.top = Math.random() * 90 + "%";
  bg.appendChild(el);
}

// ---------- Role toggle ----------
const form = document.getElementById("registerForm");
const roleButtons = document.querySelectorAll(".role");
const studentIdField = document.getElementById("studentIdField");
let role = "student";

roleButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    role = btn.dataset.role;
    roleButtons.forEach((b) => b.setAttribute("aria-pressed", String(b === btn)));
    // owners don't have a student ID
    studentIdField.hidden = role === "owner";
    clearError("studentId");
  });
});

// ---------- Validation ----------
function setError(id, message) {
  document.querySelector(`[data-for="${id}"]`).textContent = message;
  document.getElementById(id).classList.toggle("invalid", Boolean(message));
}
const clearError = (id) => setError(id, "");

form.addEventListener("submit", (e) => {
  e.preventDefault();
  const v = Object.fromEntries(new FormData(form));
  const status = document.getElementById("status");
  let ok = true;

  const check = (id, bad, message) => {
    setError(id, bad ? message : "");
    if (bad) ok = false;
  };

  check("name", !v.name.trim(), "Enter your full name");
  if (role === "student") check("studentId", !v.studentId.trim(), "Enter your student ID");
  check("email", !/^\S+@\S+\.\S+$/.test(v.email), "Enter a valid email");
  check("password", v.password.length < 8, "Use at least 8 characters");
  check("confirm", v.confirm !== v.password || !v.confirm, "Passwords don't match");

  status.style.color = ok ? "#15803d" : "#dc2626";
  status.textContent = ok
    ? `Welcome to CampusBite, ${v.name.trim().split(" ")[0]}! Registered as ${role}.`
    : "";
});

// clear an error as soon as the person starts fixing it
form.addEventListener("input", (e) => {
  if (e.target.id) clearError(e.target.id);
});
