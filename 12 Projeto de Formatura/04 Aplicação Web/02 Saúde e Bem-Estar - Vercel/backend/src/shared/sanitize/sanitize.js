export function sanitizarObjeto(valor) {
  if (Array.isArray(valor)) return valor.map((item) => sanitizarObjeto(item));
  if (!valor || typeof valor !== "object") return valor;

  const saida = {};
  for (const [chave, conteudo] of Object.entries(valor)) {
    if (chave.startsWith("$") || chave.includes(".")) continue;
    saida[chave] = sanitizarObjeto(conteudo);
  }
  return saida;
}
