import { clone, ensureEntityFound, findById, mockDb } from "@/services/api/devBypassMock/context";

export function handleNotifications(path: string, method: string, query: URLSearchParams) {
  if (path === "/notificacoes/resumo" && method === "GET") {
    const unread = mockDb.notificacoes.filter((item) => !item.lida).length;
    return { nao_lidas: unread };
  }

  if (path === "/notificacoes" && method === "GET") {
    const status = String(query.get("status") || "all").toLowerCase();
    if (status === "unread" || status === "nao_lidas") {
      return clone(mockDb.notificacoes.filter((item) => !item.lida));
    }
    return clone(mockDb.notificacoes);
  }

  if (path === "/notificacoes/lidas" && method === "PUT") {
    mockDb.notificacoes.forEach((item) => {
      item.lida = true;
    });
    return { success: true };
  }

  if (path === "/notificacoes/lidas" && method === "DELETE") {
    mockDb.notificacoes = mockDb.notificacoes.filter((item) => !item.lida);
    return { success: true };
  }

  const readMatch = path.match(/^\/notificacoes\/([^/]+)\/lida$/);
  if (readMatch && method === "PUT") {
    const notification = findById(mockDb.notificacoes, readMatch[1] || "");
    ensureEntityFound(notification, "notificacao");
    notification.lida = true;
    return clone(notification);
  }

  return null;
}
