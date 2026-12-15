const CATEGORIES = ["Food quality", "Wrong or missing item", "Delay in pickup", "Payment or wallet", "Staff behavior", "Other"];
const MAX_MB = 5;

const $ = id => document.getElementById(id);
const form = $("form");
const fields = ["order", "category", "subject", "description"];
const messages = {
  order: "Tell us which order this is about.",
  category: "Choose a category.",
  subject: "Add a short subject.",
  description: "Describe what went wrong.",
};
let photo = null;

function fillSelect(el, placeholder, options) {
  el.innerHTML = `<option value="" disabled selected hidden>${placeholder}</option>` +
    options.map(o => `<option value="${o.value}">${o.label}</option>`).join("");
}
fillSelect($("category"), "Select a category", CATEGORIES.map(c => ({ value: c, label: c })));

function setError(name, msg) {
  const input = $(name);
  $(name + "-err").textContent = msg || "";
  if (msg) input.setAttribute("aria-invalid", "true"); else input.removeAttribute("aria-invalid");
}
function validate() {
  let first = null;
  fields.forEach(name => {
    const bad = !$(name).value.trim();
    setError(name, bad ? messages[name] : "");
    if (bad && !first) first = $(name);
  });
  return first;
}
fields.forEach(name => {
  $(name).addEventListener("input", () => $(name).value.trim() && setError(name, ""));
  $(name).addEventListener("change", () => setError(name, ""));
});

/* Photo upload */
function setPhoto(file) {
  $("photo-err").textContent = "";
  if (!file) return;
  if (!file.type.startsWith("image/")) { $("photo-err").textContent = "Choose an image file."; return; }
  if (file.size > MAX_MB * 1024 * 1024) { $("photo-err").textContent = `Image must be under ${MAX_MB} MB.`; return; }
  photo = file;
  if ($("thumb").src) URL.revokeObjectURL($("thumb").src);
  $("thumb").src = URL.createObjectURL(file);
  $("fname").textContent = file.name;
  $("file").hidden = false;
  $("photo-btn").hidden = true;
}
function clearPhoto() {
  photo = null; $("photo").value = "";
  if ($("thumb").src) URL.revokeObjectURL($("thumb").src);
  $("thumb").removeAttribute("src");
  $("file").hidden = true; $("photo-btn").hidden = false;
}
$("photo-btn").addEventListener("click", () => $("photo").click());
$("photo").addEventListener("change", e => setPhoto(e.target.files[0]));
$("remove").addEventListener("click", () => { clearPhoto(); $("photo-btn").focus(); });
["dragenter", "dragover"].forEach(ev => $("photo-btn").addEventListener(ev, e => { e.preventDefault(); $("photo-btn").classList.add("over"); }));
["dragleave", "drop"].forEach(ev => $("photo-btn").addEventListener(ev, e => { e.preventDefault(); $("photo-btn").classList.remove("over"); }));
$("photo-btn").addEventListener("drop", e => setPhoto(e.dataTransfer.files[0]));

/* Submit, cancel, reset */
function resetForm() {
  form.reset(); clearPhoto();
  [...fields, "photo"].forEach(n => n === "photo" ? ($("photo-err").textContent = "") : setError(n, ""));
}
form.addEventListener("submit", e => {
  e.preventDefault();
  const firstBad = validate();
  if (firstBad) { firstBad.focus(); return; }

  const ref = "CMP-" + String(Math.floor(1000 + Math.random() * 9000));
  $("ref").textContent = ref;
  const rows = [
    ["Order", $("order").value.trim()],
    ["Category", $("category").value],
    ["Subject", $("subject").value.trim()],
    ["Photo", photo ? photo.name : "None"],
  ];
  $("summary").replaceChildren(...rows.flatMap(([k, v]) => {
    const dt = document.createElement("dt"), dd = document.createElement("dd");
    dt.textContent = k; dd.textContent = v;
    return [dt, dd];
  }));
  form.hidden = true; $("done").hidden = false; $("done").focus();
});
$("cancel").addEventListener("click", resetForm);
$("another").addEventListener("click", () => {
  resetForm(); $("done").hidden = true; form.hidden = false; $("order").focus();
});
