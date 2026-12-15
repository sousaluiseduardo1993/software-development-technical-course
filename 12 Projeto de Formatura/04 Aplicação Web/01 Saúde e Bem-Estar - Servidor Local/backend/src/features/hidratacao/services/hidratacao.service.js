import { AppError } from "#shared/errors/app-error.js";
import { validarQuantidadeAgua, validarMetaAgua } from "#features/hidratacao/validators/hidratacao.validators.js";
import { mapearHidratacao } from "#features/hidratacao/models/hidratacao.model.js";

function buildMetaMessage(antes = {}, depois = {}) {
  const anterior = Number(antes.meta_diaria_ml || 0);
  const nova = Number(depois.meta_diaria_ml || 0);
  if (anterior > 0) return `Meta de hidratacao alterada de ${anterior}ml para ${nova}ml.`;
  return `Meta de hidratacao definida em ${nova}ml por dia.`;
}

export function criarHidratacaoService({ hidratacaoRepositorio, notificacoesPublisher }) {
  return {
    async buscarHoje(usuarioId) {
      await hidratacaoRepositorio.garantirRegistroHoje(usuarioId);
      const row = await hidratacaoRepositorio.buscarHoje(usuarioId);
      return mapearHidratacao(row);
    },

    async adicionarConsumo(usuarioId, payload) {
      await hidratacaoRepositorio.garantirRegistroHoje(usuarioId);
      const antes = mapearHidratacao(await hidratacaoRepositorio.buscarHoje(usuarioId));
      const quantidade = validarQuantidadeAgua(payload || {});
      await hidratacaoRepositorio.registrarConsumo(usuarioId, quantidade);
      const depois = mapearHidratacao(await hidratacaoRepositorio.buscarHoje(usuarioId));

      const atingiuMetaPrimeiraVez =
        quantidade > 0 &&
        Number(antes.consumido_ml || 0) < Number(antes.meta_diaria_ml || 0) &&
        Number(depois.consumido_ml || 0) >= Number(depois.meta_diaria_ml || 0);

      if (atingiuMetaPrimeiraVez) {
        await notificacoesPublisher?.publicar({
          usuarioId,
          categoria: "produto",
          tipo: "hidratacao.meta_atingida",
          titulo: "Meta de hidratacao atingida",
          mensagem: `Voce atingiu ${depois.consumido_ml}ml de ${depois.meta_diaria_ml}ml hoje.`,
          origemModulo: "hidratacao",
          origemId: depois.id,
          chaveDedupe: `hidratacao:meta_atingida:${depois.data}`,
        });
      }

      return depois;
    },

    async atualizarMeta(usuarioId, payload) {
      await hidratacaoRepositorio.garantirRegistroHoje(usuarioId);
      const antes = mapearHidratacao(await hidratacaoRepositorio.buscarHoje(usuarioId));
      const meta = validarMetaAgua(payload || {});
      await hidratacaoRepositorio.atualizarMetaHoje(usuarioId, meta);
      const depois = mapearHidratacao(await hidratacaoRepositorio.buscarHoje(usuarioId));

      await notificacoesPublisher?.publicar({
        usuarioId,
        categoria: "produto",
        tipo: "hidratacao.meta_atualizada",
        titulo: "Meta de hidratacao atualizada",
        mensagem: buildMetaMessage(antes, depois),
        origemModulo: "hidratacao",
        origemId: depois.id,
        chaveDedupe: `hidratacao:meta_atualizada:${depois.data}:${depois.meta_diaria_ml}`,
      });

      return depois;
    },

    async remover(usuarioId, id) {
      if (!Number.isInteger(id) || id <= 0) throw new AppError("Identificador invalido.", 400, "VALIDACAO_DADOS");
      const removidos = await hidratacaoRepositorio.remover(usuarioId, id);
      if (!removidos) throw new AppError("Registro nao encontrado.", 404, "RECURSO_NAO_ENCONTRADO");
      return { removido: true };
    },
  };
}
