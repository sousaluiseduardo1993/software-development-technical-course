const CATEGORIAS_VALIDAS = new Set([
  "habitos",
  "refeicoes",
  "treinos",
  "agenda",
  "cobranca",
  "produto",
]);

function normalizarTexto(value, fallback = "") {
  const text = String(value || "").trim();
  return text || fallback;
}

function normalizarCategoria(value) {
  const categoria = normalizarTexto(value, "produto").toLowerCase();
  if (!CATEGORIAS_VALIDAS.has(categoria)) return "produto";
  return categoria;
}

function normalizarNumero(value) {
  const parsed = Number(value);
  if (!Number.isInteger(parsed) || parsed <= 0) return null;
  return parsed;
}

function montarPayload(payload = {}) {
  return {
    usuarioId: normalizarNumero(payload.usuarioId),
    categoria: normalizarCategoria(payload.categoria),
    tipo: normalizarTexto(payload.tipo, "sistema"),
    titulo: normalizarTexto(payload.titulo),
    mensagem: normalizarTexto(payload.mensagem),
    origemModulo: normalizarTexto(payload.origemModulo) || null,
    origemId: normalizarNumero(payload.origemId),
    chaveDedupe: normalizarTexto(payload.chaveDedupe) || null,
  };
}

export function criarNotificacoesPublisher({ notificacoesRepositorio, logger }) {
  return {
    async publicar(payload = {}) {
      const entrada = montarPayload(payload);
      if (!entrada.usuarioId || !entrada.titulo || !entrada.mensagem) {
        logger?.warn?.("[notificacoes_publisher_payload_invalido]", {
          usuarioId: entrada.usuarioId,
          tituloPresente: Boolean(entrada.titulo),
          mensagemPresente: Boolean(entrada.mensagem),
        });
        return null;
      }

      try {
        const categoriaAtiva = await notificacoesRepositorio.usuarioAceitaCategoria(
          entrada.usuarioId,
          entrada.categoria
        );

        if (!categoriaAtiva) {
          return {
            ignorada: true,
            motivo: "categoria_desabilitada",
            categoria: entrada.categoria,
          };
        }

        return await notificacoesRepositorio.criar(entrada.usuarioId, {
          categoria: entrada.categoria,
          tipo: entrada.tipo,
          titulo: entrada.titulo,
          mensagem: entrada.mensagem,
          origem_modulo: entrada.origemModulo,
          origem_id: entrada.origemId,
          chave_dedupe: entrada.chaveDedupe,
        });
      } catch (erro) {
        logger?.error?.("[notificacoes_publisher_falha]", {
          usuarioId: entrada.usuarioId,
          categoria: entrada.categoria,
          tipo: entrada.tipo,
          titulo: entrada.titulo,
          origemModulo: entrada.origemModulo,
          origemId: entrada.origemId,
          chaveDedupe: entrada.chaveDedupe,
          erro: erro?.message || String(erro),
          codigo: erro?.code || erro?.codigo || "ERRO_DESCONHECIDO",
        });
        return null;
      }
    },
  };
}
