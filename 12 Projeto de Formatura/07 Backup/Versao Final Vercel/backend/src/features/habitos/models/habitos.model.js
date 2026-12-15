export function mapearHabito(row = {}) {
  return {
    id: Number(row.id),
    titulo: String(row.titulo || ""),
    horario: String(row.horario || ""),
    ativo: Boolean(row.ativo),
    criado_em: row.criado_em || null,
  };
}
