import { Parser } from "json2csv";
import PDFDocument from "pdfkit";
import { AppError } from "#shared/errors/app-error.js";
import { env } from "#app/config/env.js";

async function carregarDados(exportacaoRepositorio, usuarioId) {
  const [usuario, refeicoes, treinos, hidratacao, habitos, agenda] = await Promise.all([
    exportacaoRepositorio.buscarUsuario(usuarioId),
    exportacaoRepositorio.buscarRefeicoes(usuarioId, env.exportMaxRowsPerCollection),
    exportacaoRepositorio.buscarTreinos(usuarioId, env.exportMaxRowsPerCollection),
    exportacaoRepositorio.buscarHidratacao(usuarioId, env.exportMaxRowsPerCollection),
    exportacaoRepositorio.buscarHabitos(usuarioId, env.exportMaxRowsPerCollection),
    exportacaoRepositorio.buscarAgenda(usuarioId, env.exportMaxRowsPerCollection),
  ]);

  if (!usuario) throw new AppError("Usuario nao encontrado.", 404, "USUARIO_NAO_ENCONTRADO");

  return { usuario, refeicoes, treinos, hidratacao, habitos, agenda };
}

function csvSafe(value) {
  if (value == null) return "";
  const text = typeof value === "object" ? JSON.stringify(value) : String(value);
  return /^[=+\-@\t\r]/.test(text) ? `'${text}` : text;
}

function flattenForCsv(dados) {
  const rows = [];
  for (const [section, records] of Object.entries(dados)) {
    const list = Array.isArray(records) ? records : [records];
    for (let index = 0; index < list.length; index += 1) {
      const record = list[index] || {};
      for (const [field, value] of Object.entries(record)) {
        rows.push({
          secao: csvSafe(section),
          registro: index + 1,
          campo: csvSafe(field),
          valor: csvSafe(value),
        });
      }
    }
  }
  return rows;
}

export function criarExportacaoService({ exportacaoRepositorio, notificacoesPublisher }) {
  return {
    async gerarCsv(usuarioId) {
      const dados = await carregarDados(exportacaoRepositorio, usuarioId);

      await notificacoesPublisher?.publicar({
        usuarioId,
        categoria: "produto",
        tipo: "exportacao.csv",
        titulo: "Relatorio CSV gerado",
        mensagem: "Seu relatorio em CSV foi gerado e enviado para download.",
        origemModulo: "exportacao",
      });

      return new Parser({ fields: ["secao", "registro", "campo", "valor"] }).parse(flattenForCsv(dados));
    },

    async gerarPdf(usuarioId, res) {
      const dados = await carregarDados(exportacaoRepositorio, usuarioId);

      await notificacoesPublisher?.publicar({
        usuarioId,
        categoria: "produto",
        tipo: "exportacao.pdf",
        titulo: "Relatorio PDF gerado",
        mensagem: "Seu relatorio em PDF foi gerado e enviado para download.",
        origemModulo: "exportacao",
      });

      const doc = new PDFDocument();
      res.setHeader("Content-Type", "application/pdf");
      res.setHeader("Content-Disposition", "attachment; filename=relatorio_saude_bem_estar.pdf");
      doc.pipe(res);

      doc.fontSize(20).text("Relatório Saúde e Bem-Estar", { align: "center" });
      doc.moveDown();

      doc.fontSize(14).text(`Usuario: ${dados.usuario.nome}`);
      doc.text(`E-mail: ${dados.usuario.email}`);
      doc.text(`Telefone: ${dados.usuario.telefone || "Nao informado"}`);
      doc.moveDown();

      doc.fontSize(16).text("Treinos:");
      dados.treinos.forEach((t) => doc.text(`- ${t.tipo} (${t.grupo_muscular || "N/A"}) - ${t.duracao_min || 0}min`));
      doc.moveDown();

      doc.fontSize(16).text("Hidratacao:");
      dados.hidratacao.forEach((h) => doc.text(`- ${h.data} - ${h.consumido_ml}/${h.meta_diaria_ml}ml`));
      doc.moveDown();

      doc.fontSize(16).text("Refeicoes:");
      dados.refeicoes.forEach((r) => doc.text(`- ${r.titulo} - ${r.tipo_refeicao || "N/A"} (${r.calorias || 0} kcal)`));
      doc.moveDown();

      doc.fontSize(16).text("Agenda:");
      dados.agenda.forEach((a) => doc.text(`- ${a.titulo} - ${a.data_evento} ${a.hora_evento}`));
      doc.moveDown();

      doc.fontSize(16).text("Habitos:");
      dados.habitos.forEach((h) => doc.text(`- ${h.titulo} (${h.ativo ? "Ativo" : "Inativo"})`));

      doc.end();
    },
  };
}
