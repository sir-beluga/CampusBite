const replyForm = document.querySelector("#reply-form");
const replyInput = document.querySelector("#reply-input");
const messageList = document.querySelector("#message-list");
const feedback = document.querySelector("#form-feedback");
const withdrawButton = document.querySelector("#withdraw-button");
const confirmDialog = document.querySelector("#confirm-dialog");
const confirmWithdrawButton = document.querySelector("#confirm-withdraw");

function currentMessageTime() {
  return new Intl.DateTimeFormat("en", {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date());
}

replyForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const messageText = replyInput.value.trim();
  if (!messageText) {
    replyInput.focus();
    return;
  }

  const message = document.createElement("li");
  message.className = "message message-student";

  const meta = document.createElement("div");
  meta.className = "message-meta";
  const author = document.createElement("strong");
  author.textContent = "You";
  const time = document.createElement("time");
  time.dateTime = new Date().toISOString();
  time.textContent = currentMessageTime();

  const bubble = document.createElement("p");
  bubble.className = "message-bubble";
  bubble.textContent = messageText;

  meta.append(author, time);
  message.append(meta, bubble);
  messageList.append(message);
  replyInput.value = "";
  feedback.textContent = "Reply added.";
  replyInput.focus();
});

withdrawButton.addEventListener("click", () => {
  confirmDialog.showModal();
});

confirmWithdrawButton.addEventListener("click", (event) => {
  event.preventDefault();
  confirmDialog.close("withdraw");
  withdrawButton.disabled = true;
  withdrawButton.textContent = "Complaint withdrawn";
  withdrawButton.setAttribute("aria-label", "Complaint withdrawn");
  feedback.textContent = "This complaint has been withdrawn.";
  document.querySelector(".status-pill").innerHTML =
    '<span class="status-dot"></span>Withdrawn';
  document.querySelector(".status-pill").style.backgroundColor = "#efedeb";
  document.querySelector(".status-pill").style.color = "#625d58";
});

confirmDialog.addEventListener("click", (event) => {
  if (event.target === confirmDialog) confirmDialog.close("cancel");
});
