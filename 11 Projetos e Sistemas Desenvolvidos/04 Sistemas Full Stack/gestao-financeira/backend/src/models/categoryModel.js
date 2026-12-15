export function mapCategoryRow(row) {
  if (!row) {
    return null;
  }

  return {
    id: Number(row.id),
    nome: row.nome,
    tipo: row.tipo,
    usuario_id: Number(row.usuario_id),
    created_at: row.created_at,
    updated_at: row.updated_at
  };
}
