export function normalizarCanal(canal, padrao = "web") {
  const valor = String(canal || "").trim().toLowerCase();
  if (valor === "mobile") return "mobile";
  if (valor === "web") return "web";
  return padrao;
}
