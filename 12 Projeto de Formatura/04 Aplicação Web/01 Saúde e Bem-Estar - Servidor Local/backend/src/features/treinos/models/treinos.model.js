export function mapearTreino(row = {}) {
  return {
    id: Number(row.id),
    tipo: String(row.tipo || ""),
    grupo_muscular: String(row.grupo_muscular || ""),
    duracao_min: Number(row.duracao_min || 0),
    data_hora: String(row.data_hora || ""),
    observacao: String(row.observacao || ""),
    criado_em: row.criado_em || null,
  };
}
