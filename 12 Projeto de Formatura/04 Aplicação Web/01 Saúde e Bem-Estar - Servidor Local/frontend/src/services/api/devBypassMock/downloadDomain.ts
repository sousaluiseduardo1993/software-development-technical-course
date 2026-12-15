import { ApiError } from "@/services/api/adapters/httpAdapter";
import { mockDb } from "@/services/api/devBypassMock/context";
import { filterAdminAudit } from "@/services/api/devBypassMock/adminDomain";

export function buildDownloadContent(path: string, query: URLSearchParams | null = null) {
  if (path === "/admin/auditoria/exportar") {
    const items = filterAdminAudit(query || new URLSearchParams(), mockDb.admin_auditoria);
    const header = "id,criado_em,acao,status,admin_email,alvo_email,ip,detalhes_json\\n";
    const rows = items.map((item) => {
      const details = JSON.stringify(item.detalhes || {}).replace(/"/g, '""');
      return [
        item.id,
        item.criado_em,
        item.acao,
        item.status,
        item.admin?.email || "",
        item.alvo?.email || "",
        item.ip || "",
        `"${details}"`,
      ].join(",");
    });

    return {
      filename: "auditoria_admin.csv",
      contentType: "text/csv;charset=utf-8",
      content: header + rows.join("\\n"),
    };
  }

  if (path === "/exportacao/csv") {
    return {
      filename: "relatorio_saude_bem_estar.csv",
      contentType: "text/csv;charset=utf-8",
      content:
        "tipo,total\\nhabitos," +
        mockDb.habitos.length +
        "\\nrefeicoes," +
        mockDb.refeicoes.length +
        "\\ntreinos," +
        mockDb.treinos.length +
        "\\nagenda," +
        mockDb.agenda.length +
        "\\n",
    };
  }

  if (path === "/exportacao/pdf") {
    return {
      filename: "relatorio_saude_bem_estar.pdf",
      contentType: "application/pdf",
      content: "PDF local de demonstracao.",
    };
  }

  const invoiceMatch = path.match(/^\/conta\/faturas\/([^/]+)\/pdf$/);
  if (invoiceMatch) {
    const id = invoiceMatch[1] || "";
    return {
      filename: `fatura_${id}.pdf`,
      contentType: "application/pdf",
      content: `Fatura local ${id}.`,
    };
  }

  throw new ApiError("Download nao suportado no modo local.", 404, "NOT_FOUND");
}

export function triggerBrowserDownload(filename: string, contentType: string, content: string) {
  if (typeof window === "undefined" || typeof document === "undefined") return;
  const blob = new Blob([content], { type: contentType });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 0);
}
