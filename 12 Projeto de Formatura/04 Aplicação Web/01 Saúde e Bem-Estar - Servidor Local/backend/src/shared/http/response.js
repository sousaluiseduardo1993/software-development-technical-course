export function respostaSucesso(res, dados = null, meta = null, status = 200) {
  const payload = { sucesso: true, dados };
  if (meta != null) payload.meta = meta;
  return res.status(status).json(payload);
}
