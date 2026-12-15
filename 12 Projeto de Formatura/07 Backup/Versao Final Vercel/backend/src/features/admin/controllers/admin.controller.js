import { asyncHandler } from "#app/middlewares/error.middleware.js";
import { respostaSucesso } from "#shared/http/response.js";
import { validarFaturaIdAdmin, validarUsuarioIdAdmin } from "#features/admin/validators/admin.validators.js";

export function criarAdminController({ adminService }) {
  return {
    resumo: asyncHandler(async (req, res) => {
      const dados = await adminService.obterResumo();
      return respostaSucesso(res, dados);
    }),

    listarUsuarios: asyncHandler(async (req, res) => {
      const dados = await adminService.listarUsuarios(req.query || {});
      res.set("X-Total-Count", String(dados.total || 0));
      return respostaSucesso(res, { items: dados.items, total: dados.total || 0 });
    }),

    obterUsuarioDetalhe: asyncHandler(async (req, res) => {
      const usuarioId = validarUsuarioIdAdmin(req.params.id);
      const dados = await adminService.obterUsuarioDetalhe(usuarioId);
      return respostaSucesso(res, dados);
    }),

    obterUsuarioDiagnostico: asyncHandler(async (req, res) => {
      const usuarioId = validarUsuarioIdAdmin(req.params.id);
      const dados = await adminService.obterDiagnosticoUsuario(usuarioId);
      return respostaSucesso(res, dados);
    }),

    confirmarSenhaStepUp: asyncHandler(async (req, res) => {
      const dados = await adminService.confirmarSenhaStepUp(req.usuario.id, req.usuario.jti, req.body || {}, req);
      return respostaSucesso(res, dados);
    }),

    atualizarPapel: asyncHandler(async (req, res) => {
      const usuarioId = validarUsuarioIdAdmin(req.params.id);
      const dados = await adminService.atualizarPapel(req.usuario.id, usuarioId, req.body || {}, req);
      return respostaSucesso(res, dados);
    }),

    atualizarStatusConta: asyncHandler(async (req, res) => {
      const usuarioId = validarUsuarioIdAdmin(req.params.id);
      const dados = await adminService.atualizarStatusConta(req.usuario.id, usuarioId, req.body || {}, req);
      return respostaSucesso(res, dados);
    }),

    restaurarUsuario: asyncHandler(async (req, res) => {
      const usuarioId = validarUsuarioIdAdmin(req.params.id);
      const dados = await adminService.restaurarUsuario(req.usuario.id, usuarioId, req.body || {}, req);
      return respostaSucesso(res, dados);
    }),

    revogarSessoes: asyncHandler(async (req, res) => {
      const usuarioId = validarUsuarioIdAdmin(req.params.id);
      const dados = await adminService.revogarTodasSessoes(req.usuario.id, usuarioId, req.body || {}, req);
      return respostaSucesso(res, dados);
    }),

    excluirUsuario: asyncHandler(async (req, res) => {
      const usuarioId = validarUsuarioIdAdmin(req.params.id);
      const dados = await adminService.excluirUsuario(req.usuario.id, usuarioId, req.body || {}, req);
      return respostaSucesso(res, dados);
    }),

    resetarSenhaUsuario: asyncHandler(async (req, res) => {
      const usuarioId = validarUsuarioIdAdmin(req.params.id);
      const dados = await adminService.resetarSenhaUsuario(req.usuario.id, usuarioId, req.body || {}, req);
      return respostaSucesso(res, dados);
    }),

    convidarAdministrador: asyncHandler(async (req, res) => {
      const dados = await adminService.convidarAdministrador(req.usuario.id, req.body || {}, req);
      return respostaSucesso(res, dados);
    }),

    atualizarPlanoUsuario: asyncHandler(async (req, res) => {
      const usuarioId = validarUsuarioIdAdmin(req.params.id);
      const dados = await adminService.atualizarPlanoUsuario(req.usuario.id, usuarioId, req.body || {}, req);
      return respostaSucesso(res, dados);
    }),

    atualizarStatusFatura: asyncHandler(async (req, res) => {
      const faturaId = validarFaturaIdAdmin(req.params.id);
      const dados = await adminService.atualizarStatusFatura(req.usuario.id, faturaId, req.body || {}, req);
      return respostaSucesso(res, dados);
    }),

    preflightManutencao: asyncHandler(async (req, res) => {
      const usuarioId = validarUsuarioIdAdmin(req.params.id);
      const dados = await adminService.preflightManutencao(usuarioId, req.body || {});
      return respostaSucesso(res, dados);
    }),

    marcarNotificacoesLidas: asyncHandler(async (req, res) => {
      const usuarioId = validarUsuarioIdAdmin(req.params.id);
      const dados = await adminService.marcarNotificacoesLidas(req.usuario.id, usuarioId, req.body || {}, req);
      return respostaSucesso(res, dados);
    }),

    excluirNotificacoesLidas: asyncHandler(async (req, res) => {
      const usuarioId = validarUsuarioIdAdmin(req.params.id);
      const dados = await adminService.excluirNotificacoesLidas(req.usuario.id, usuarioId, req.body || {}, req);
      return respostaSucesso(res, dados);
    }),

    excluirHistoricoLogins: asyncHandler(async (req, res) => {
      const usuarioId = validarUsuarioIdAdmin(req.params.id);
      const dados = await adminService.excluirHistoricoLogins(req.usuario.id, usuarioId, req.body || {}, req);
      return respostaSucesso(res, dados);
    }),

    excluirSessoesRevogadas: asyncHandler(async (req, res) => {
      const usuarioId = validarUsuarioIdAdmin(req.params.id);
      const dados = await adminService.excluirSessoesRevogadas(req.usuario.id, usuarioId, req.body || {}, req);
      return respostaSucesso(res, dados);
    }),

    limparDadosUsuario: asyncHandler(async (req, res) => {
      const usuarioId = validarUsuarioIdAdmin(req.params.id);
      const dados = await adminService.limparDadosUsuario(req.usuario.id, usuarioId, req.body || {}, req);
      return respostaSucesso(res, dados);
    }),

    listarAuditoria: asyncHandler(async (req, res) => {
      const dados = await adminService.listarAuditoria(req.query || {});
      res.set("X-Total-Count", String(dados.total || 0));
      return respostaSucesso(res, { items: dados.items, total: dados.total || 0 });
    }),

    exportarAuditoria: asyncHandler(async (req, res) => {
      const dados = await adminService.exportarAuditoriaCsv(req.query || {});
      res.setHeader("Content-Type", dados.contentType);
      res.setHeader("Content-Disposition", `attachment; filename=${dados.filename}`);
      return res.status(200).send(dados.content);
    }),
  };
}
