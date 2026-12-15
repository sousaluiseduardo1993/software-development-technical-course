import { ApiError } from "@/services/api/adapters/httpAdapter";
import { clone, mockDb, removeById } from "@/services/api/devBypassMock/context";
import type { AccountProfilePayloadDto } from "@/types/api";

type AccountNotificationsPayload = {
  canais?: Partial<{
    push: boolean;
    email: boolean;
    sms: boolean;
  }>;
  categorias?: Partial<{
    habitos: boolean;
    refeicoes: boolean;
    treinos: boolean;
    agenda: boolean;
    cobranca: boolean;
    produto: boolean;
  }>;
  frequencia?: string;
};

type AccountDomainPayload = Partial<AccountProfilePayloadDto> &
  AccountNotificationsPayload & {
    email?: string;
    senha?: string;
    codigo?: string;
  };

function asPayload(value: unknown): AccountDomainPayload {
  return typeof value === "object" && value !== null ? (value as AccountDomainPayload) : {};
}

export function handleAccount(path: string, method: string, body: unknown) {
  const payload = asPayload(body);

  if (path === "/conta" && method === "GET") {
    return clone(mockDb.conta);
  }

  if (path === "/conta/perfil" && method === "PUT") {
    if (payload.nome !== undefined) mockDb.conta.perfil.nome = String(payload.nome || "");
    if (payload.telefone !== undefined) mockDb.conta.perfil.telefone = String(payload.telefone || "");
    if (payload.idioma !== undefined) mockDb.conta.perfil.idioma = String(payload.idioma || "pt-BR");
    if (payload.fuso_horario !== undefined) {
      mockDb.conta.perfil.fuso_horario = String(payload.fuso_horario || "America/Sao_Paulo");
    }
    return clone(mockDb.conta);
  }

  if (path === "/conta/email" && method === "PUT") {
    mockDb.conta.seguranca.email_pendente = String(payload.email || "");
    return { success: true, email_pendente: mockDb.conta.seguranca.email_pendente };
  }

  if (path === "/conta/seguranca/senha" && method === "POST") {
    return { success: true };
  }

  if (path === "/conta/seguranca/logins" && method === "DELETE") {
    const removidos = mockDb.conta.seguranca.auditoria_login.length;
    mockDb.conta.seguranca.auditoria_login = [];
    return { removidos };
  }

  if (path === "/conta/notificacoes" && method === "PUT") {
    const canais = payload.canais;
    const categorias = payload.categorias;
    if (canais) {
      mockDb.conta.notificacoes.canais = { ...mockDb.conta.notificacoes.canais, ...canais };
    }
    if (categorias) {
      mockDb.conta.notificacoes.categorias = {
        ...mockDb.conta.notificacoes.categorias,
        ...categorias,
      };
    }
    if (payload.frequencia) {
      mockDb.conta.notificacoes.frequencia = String(payload.frequencia);
    }
    return clone(mockDb.conta.notificacoes);
  }

  if (path === "/conta/plano/upgrade" && method === "POST") {
    mockDb.conta.plano.nivel = "pro";
    mockDb.conta.plano.status = "active";
    return clone(mockDb.conta.plano);
  }

  if (path === "/conta/plano/cancelar" && method === "POST") {
    mockDb.conta.plano.status = "canceled";
    return clone(mockDb.conta.plano);
  }

  if (path === "/conta/sessoes" && method === "GET") {
    return {
      sessoes: clone(mockDb.conta.seguranca.sessoes.filter((session) => session.ativa)),
    };
  }

  if (path === "/conta/sessoes" && method === "DELETE") {
    const total = Math.max(0, mockDb.conta.seguranca.sessoes.length - 1);
    mockDb.conta.seguranca.sessoes = mockDb.conta.seguranca.sessoes.slice(0, 1);
    return { revogadas: total };
  }

  if (path === "/conta/faturas" && method === "DELETE") {
    const removidas = mockDb.conta.cobranca.faturas.length;
    mockDb.conta.cobranca.faturas = [];
    return { removidas };
  }

  const sessionMatch = path.match(/^\/conta\/sessoes\/([^/]+)$/);
  if (sessionMatch && method === "DELETE") {
    const session = mockDb.conta.seguranca.sessoes.find(
      (item) => String(item.id) === String(sessionMatch[1])
    );
    if (session?.atual) {
      throw new ApiError("A sessao atual deve ser encerrada pelo logout.", 409, "SESSAO_ATUAL");
    }
    removeById(mockDb.conta.seguranca.sessoes, sessionMatch[1] || "");
    return { success: true };
  }

  if (path === "/conta" && method === "DELETE") {
    return { success: true };
  }

  return null;
}
