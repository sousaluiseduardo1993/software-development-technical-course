export function mapUserRow(row) {
  if (!row) {
    return null;
  }

  return {
    id: Number(row.id),
    nome: row.nome,
    email: row.email,
    senhaHash: row.senha_hash,
    createdAt: row.created_at,
    updatedAt: row.updated_at
  };
}

export function toPublicUser(user) {
  if (!user) {
    return null;
  }

  return {
    id: user.id,
    nome: user.nome,
    email: user.email,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt
  };
}
