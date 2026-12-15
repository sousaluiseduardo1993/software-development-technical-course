export function mapearRefeicao(row = {}) {
  return {
    id: Number(row.id),
    titulo: String(row.titulo || ""),
    tipo_refeicao: String(row.tipo_refeicao || ""),
    calorias: Number(row.calorias || 0),
    data_hora: String(row.data_hora || ""),
    descricao: String(row.descricao || ""),
    observacao: String(row.observacao || ""),
    criado_em: row.criado_em || null,
  };
}
