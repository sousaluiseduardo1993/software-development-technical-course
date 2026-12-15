import { asyncHandler } from "#app/middlewares/error.middleware.js";
import { validarUsuarioIdExportacao } from "#features/exportacao/validators/exportacao.validators.js";

export function criarExportacaoController({ exportacaoService }) {
  return {
    exportarCsv: asyncHandler(async (req, res) => {
      const usuarioId = validarUsuarioIdExportacao(req.usuario?.id);
      const csv = await exportacaoService.gerarCsv(usuarioId);
      res.header("Content-Type", "text/csv");
      res.attachment("relatorio_saude_bem_estar.csv");
      return res.send(csv);
    }),

    exportarPdf: asyncHandler(async (req, res) => {
      const usuarioId = validarUsuarioIdExportacao(req.usuario?.id);
      await exportacaoService.gerarPdf(usuarioId, res);
      return undefined;
    }),
  };
}
