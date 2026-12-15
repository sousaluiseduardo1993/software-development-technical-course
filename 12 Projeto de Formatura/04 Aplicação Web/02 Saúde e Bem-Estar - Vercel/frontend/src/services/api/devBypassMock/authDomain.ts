import {
  DEV_BYPASS_TOKEN,
  DEV_ROOT_USER_EMAIL,
  DEV_ROOT_USER_ID,
  DEV_ROOT_USER_NAME,
  mockDb,
  syncPrimaryAdminFromProfile,
} from "@/services/api/devBypassMock/context";

type AuthDomainPayload = {
  email?: string;
  nome?: string;
};

function asPayload(value: unknown): AuthDomainPayload {
  return typeof value === "object" && value !== null ? (value as AuthDomainPayload) : {};
}

export function handleAuth(path: string, method: string, body: unknown) {
  const payload = asPayload(body);

  if (path === "/autenticacao/eu" && method === "GET") {
    syncPrimaryAdminFromProfile();
    return {
      id: DEV_ROOT_USER_ID,
      nome: mockDb.conta.perfil.nome,
      name: mockDb.conta.perfil.nome,
      email: mockDb.conta.perfil.email,
      role: "admin",
      status_conta: "active",
    };
  }

  if (path === "/autenticacao/login" && method === "POST") {
    const email = String(payload.email || DEV_ROOT_USER_EMAIL);
    syncPrimaryAdminFromProfile();
    return {
      token: DEV_BYPASS_TOKEN,
      usuario: {
        id: DEV_ROOT_USER_ID,
        nome: DEV_ROOT_USER_NAME,
        email,
        role: "admin",
        status_conta: "active",
      },
    };
  }

  if (path === "/autenticacao/cadastro" && method === "POST") {
    const nome = String(payload.nome || DEV_ROOT_USER_NAME);
    const email = String(payload.email || DEV_ROOT_USER_EMAIL);
    mockDb.conta.perfil.nome = nome;
    mockDb.conta.perfil.email = email;
    syncPrimaryAdminFromProfile();
    return {
      token: DEV_BYPASS_TOKEN,
      usuario: {
        id: DEV_ROOT_USER_ID,
        nome,
        email,
        role: "admin",
        status_conta: "active",
      },
    };
  }

  if (path === "/autenticacao/esqueci-senha" && method === "POST") {
    return { mensagem: "Solicitacao processada em modo local.", token_local: "local-reset-token" };
  }

  if (path === "/autenticacao/redefinir-senha" && method === "POST") {
    return { mensagem: "Senha redefinida em modo local." };
  }

  if (path === "/autenticacao/confirmar-email" && method === "POST") {
    const pending = mockDb.conta.seguranca.email_pendente;
    if (pending) {
      mockDb.conta.perfil.email = pending;
      mockDb.conta.seguranca.email_pendente = null;
    }
    return { mensagem: "E-mail confirmado." };
  }

  return null;
}
