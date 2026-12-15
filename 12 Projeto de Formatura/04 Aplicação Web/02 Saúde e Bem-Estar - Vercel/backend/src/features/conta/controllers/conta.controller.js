import { asyncHandler } from "#app/middlewares/error.middleware.js";
import { respostaSucesso } from "#shared/http/response.js";
import { parsePositiveInt } from "#shared/parsing/parse.js";

export function criarContaController({ contaService }) {
  return {
    obterConta: asyncHandler(async (req, res) => {
      const dados = await contaService.obterConta(req.usuario.id, req.usuario.jti);
      return respostaSucesso(res, dados);
    }),

    atualizarPerfil: asyncHandler(async (req, res) => {
      const dados = await contaService.atualizarPerfil(req.usuario.id, req.body || {});
      return respostaSucesso(res, dados);
    }),

    solicitarTrocaEmail: asyncHandler(async (req, res) => {
      const dados = await contaService.solicitarTrocaEmail(req.usuario.id, req.body || {});
      return respostaSucesso(res, dados);
    }),

    trocarSenha: asyncHandler(async (req, res) => {
      const dados = await contaService.trocarSenha(req.usuario.id, req.body || {}, req.usuario.jti);
      return respostaSucesso(res, dados);
    }),

    listarSessoes: asyncHandler(async (req, res) => {
      const dados = await contaService.listarSessoes(req.usuario.id, req.usuario.jti);
      return respostaSucesso(res, dados);
    }),

    limparHistoricoLogins: asyncHandler(async (req, res) => {
      const dados = await contaService.limparHistoricoLogins(req.usuario.id);
      return respostaSucesso(res, dados);
    }),

    revogarSessao: asyncHandler(async (req, res) => {
      const sessaoId = parsePositiveInt(req.params.id, { field: "id da sessao" });
      const dados = await contaService.revogarSessao(req.usuario.id, sessaoId, req.usuario.jti);
      return respostaSucesso(res, dados);
    }),

    revogarTodasSessoes: asyncHandler(async (req, res) => {
      const dados = await contaService.revogarTodasSessoes(req.usuario.id, req.usuario.jti);
      return respostaSucesso(res, dados);
    }),

    atualizarPreferenciasNotificacao: asyncHandler(async (req, res) => {
      const dados = await contaService.atualizarPreferenciasNotificacao(req.usuario.id, req.body || {});
      return respostaSucesso(res, dados);
    }),

    upgradePlano: asyncHandler(async (req, res) => {
      const dados = await contaService.fazerUpgradePlano(req.usuario.id);
      return respostaSucesso(res, dados);
    }),

    cancelarPlano: asyncHandler(async (req, res) => {
      const dados = await contaService.cancelarPlano(req.usuario.id);
      return respostaSucesso(res, dados);
    }),

    limparHistoricoFaturas: asyncHandler(async (req, res) => {
      const dados = await contaService.limparHistoricoFaturas(req.usuario.id);
      return respostaSucesso(res, dados);
    }),

    baixarFaturaPdf: asyncHandler(async (req, res) => {
      const faturaId = parsePositiveInt(req.params.id, { field: "id da fatura" });
      const fatura = await contaService.buscarFatura(req.usuario.id, faturaId);
      const conta = await contaService.obterConta(req.usuario.id);
      contaService.gerarPdfFatura(res, fatura, conta?.perfil || {});
    }),

    excluirConta: asyncHandler(async (req, res) => {
      await contaService.validarSenhaParaExcluir(req.usuario.id, req.body?.senha);
      const dados = await contaService.excluirConta(req.usuario.id);
      return respostaSucesso(res, dados);
    }),
  };
}
