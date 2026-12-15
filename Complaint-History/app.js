const COMPLAINTS = [
  { id: "C-0042", subject: "Order delayed by 20 minutes", order: "#1010", category: "Delay", status: "inreview", filed: "Oct 28",
    detail: "My pickup was ready 20 minutes after the time I selected.", response: "" },
  { id: "C-0037", subject: "Wrong item received", order: "#1004", category: "Wrong item", status: "resolved", filed: "Oct 24",
    detail: "I ordered Veg Fried Rice but received a different dish.", response: "The canteen apologized and the order was corrected." },
  { id: "C-0031", subject: "Food served cold", order: "#0990", category: "Food quality", status: "resolved", filed: "Oct 18",
    detail: "The food was cold when I picked it up.", response: "Feedback shared with the kitchen staff." },
  { id: "C-0027", subject: "Wallet balance not updated", order: "#0981", category: "Payment", status: "resolved", filed: "Oct 12",
    detail: "My wallet balance did not change after a refund.", response: "The balance has been corrected." },
  { id: "C-0022", subject: "Order canceled without notice", order: "#0975", category: "Other", status: "rejected", filed: "Oct 5",
    detail: "My order was canceled and I was not told.", response: "The order was canceled because the item was out of stock, so no further action was taken." },
  { id: "C-0019", subject: "Missing item in order", order: "#0966", category: "Wrong item", status: "resolved", filed: "Sep 30",
    detail: "One item was missing from my order.", response: "The missing item was provided." },
];
const LABEL = { inreview: "In Review", resolved: "Resolved", rejected: "Rejected" };

const $ = id => document.getElementById(id);
const state = { filter: "all" };

function esc(s) {
  const d = document.createElement("div");
  d.textContent = s;
  return d.innerHTML;
}

function renderRows() {
  const list = COMPLAINTS.filter(c => state.filter === "all" || c.status === state.filter);
  $("rows").innerHTML = list.map(c => `
    <tr>
      <td><span class="num">${esc(c.id)}</span></td>
      <td>${esc(c.subject)}</td>
      <td class="total">${esc(c.order)}</td>
      <td>${esc(c.category)}</td>
      <td><span class="pill ${c.status}"><i></i>${LABEL[c.status]}</span></td>
      <td class="date">${esc(c.filed)}</td>
      <td class="act"><button class="btn" data-id="${c.id}">View</button></td>
    </tr>`).join("");
  $("empty").hidden = list.length > 0;
}

function openDialog(c) {
  $("dlg-title").textContent = `Complaint ${c.id}`;
  const outcome = c.status === "inreview" ? "Decision pending" : LABEL[c.status];
  const note = c.response
    ? `<p class="note"><small>Canteen response</small>${esc(c.response)}</p>`
    : `<p class="note"><small>Canteen response</small>No response yet. The canteen is still reviewing this complaint.</p>`;
  $("dlg-body").innerHTML = `
    <dl>
      <dt>Subject</dt><dd>${esc(c.subject)}</dd>
      <dt>Order</dt><dd>${esc(c.order)}</dd>
      <dt>Category</dt><dd>${esc(c.category)}</dd>
      <dt>Status</dt><dd>${LABEL[c.status]}</dd>
      <dt>Filed</dt><dd>${esc(c.filed)}</dd>
    </dl>
    <p class="note"><small>Your description</small>${esc(c.detail)}</p>
    ${note}
    <h3>Progress</h3>
    <ol class="steps">
      <li class="done">Complaint filed</li>
      <li class="${c.status === "inreview" ? "now" : "done"}">Under review</li>
      <li class="${c.status === "inreview" ? "" : "now"}">${outcome}</li>
    </ol>`;
  $("dlg").showModal();
}

document.querySelector(".tabs").addEventListener("click", e => {
  const t = e.target.closest(".tab");
  if (!t) return;
  state.filter = t.dataset.key;
  document.querySelectorAll(".tab").forEach(b => b.setAttribute("aria-selected", b === t));
  renderRows();
});
$("rows").addEventListener("click", e => {
  const b = e.target.closest("button[data-id]");
  if (b) openDialog(COMPLAINTS.find(c => c.id === b.dataset.id));
});
$("close").addEventListener("click", () => $("dlg").close());
$("dlg").addEventListener("click", e => { if (e.target === $("dlg")) $("dlg").close(); });

renderRows();
