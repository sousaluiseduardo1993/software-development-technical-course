export function mapearEventoAgenda(row = {}) {
  return {
    id: Number(row.id),
    titulo: String(row.titulo || ""),
    descricao: String(row.descricao || ""),
    data_evento: String(row.data_evento || ""),
    hora_evento: String(row.hora_evento || ""),
    criado_em: row.criado_em || null,
  };
}
