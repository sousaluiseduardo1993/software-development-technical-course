export function mapTransactionRow(row) {
  if (!row) {
    return null;
  }

  return {
    id: Number(row.id),
    descricao: row.descricao,
    valor: Number(row.valor),
    tipo: row.tipo,
    data_lancamento: row.data_lancamento,
    usuario_id: Number(row.usuario_id),
    categoria_id: Number(row.categoria_id),
    categoria_nome: row.categoria_nome,
    created_at: row.created_at,
    updated_at: row.updated_at
  };
}
