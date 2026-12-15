export class AppError extends Error {
  constructor(mensagem, status = 500, codigo = "ERRO_INTERNO", detalhes = null) {
    super(String(mensagem || "Erro interno no servidor."));
    this.name = "AppError";
    this.status = Number(status) || 500;
    this.codigo = String(codigo || "ERRO_INTERNO");
    this.detalhes = detalhes ?? null;
  }
}

export function paraAppError(erro) {
  if (erro instanceof AppError) return erro;
  return new AppError(
    erro?.message || "Erro interno no servidor.",
    erro?.status || erro?.statusCode || 500,
    erro?.codigo || erro?.code || "ERRO_INTERNO",
    erro?.detalhes || erro?.details || null
  );
}
