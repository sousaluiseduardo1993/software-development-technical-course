export function notFoundHandler(req, res) {
  res.status(404).json({ message: "Rota nao encontrada.", code: "ROUTE_NOT_FOUND" });
}

export function errorHandler(error, req, res, next) {
  const status = error.status || 500;
  const message = error.message || "Erro interno do servidor.";
  const code = error.code || null;

  if (status >= 500) {
    // eslint-disable-next-line no-console
    console.error(error);
  }

  const payload = { message };
  if (code) {
    payload.code = code;
  }

  res.status(status).json(payload);
}
