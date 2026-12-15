export function mapearNotificacao(row = {}) {
  const tipo = String(row.tipo || "sistema");
  const categoria = String(row.categoria || "").trim() || tipo.split(".")[0] || "produto";
  const origemModulo = String(row.origem_modulo || "").trim() || categoria || null;
  const origemId = Number(row.origem_id || 0) || null;

  return {
    id: Number(row.id),
    categoria,
    titulo: String(row.titulo || ""),
    mensagem: String(row.mensagem || ""),
    tipo,
    origem_modulo: origemModulo,
    origem_id: origemId,
    lida: Boolean(row.lida),
    data_envio: row.data_envio || null,
  };
}
