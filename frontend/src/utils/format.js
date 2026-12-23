export function formatPrice(amount) {
  const value = Number(amount) || 0;
  return `Rs ${value.toLocaleString("en-IN", { maximumFractionDigits: 2 })}`;
}

export function formatDate(isoString) {
  if (!isoString) return "";
  return new Date(isoString).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}
