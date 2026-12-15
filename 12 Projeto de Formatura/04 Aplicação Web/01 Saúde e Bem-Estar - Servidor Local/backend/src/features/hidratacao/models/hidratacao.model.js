export function mapearHidratacao(row = {}) {
  return {
    id: Number(row.id),
    data: String(row.data || ""),
    meta_diaria_ml: Number(row.meta_diaria_ml || 2000),
    consumido_ml: Number(row.consumido_ml || 0),
    atualizado_em: row.atualizado_em || null,
  };
}
