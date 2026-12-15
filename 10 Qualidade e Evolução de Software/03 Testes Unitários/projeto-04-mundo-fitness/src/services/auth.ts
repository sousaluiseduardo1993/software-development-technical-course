import type {
  CodigoErroAutenticacao,
  CredenciaisLogin,
  SessaoAutenticada,
  UsuarioMock
} from "../types/domain";
import { validarEmail } from "../utils/validators";

export class ErroAutenticacao extends Error {
  constructor(
    public readonly codigo: CodigoErroAutenticacao,
    mensagem: string
  ) {
    super(mensagem);
    this.name = "ErroAutenticacao";
  }
}

function gerarToken(usuario: UsuarioMock): string {
  return Buffer.from(`${usuario.id}:${usuario.email}`, "utf-8").toString("base64url");
}

export function autenticarUsuario(
  credenciais: CredenciaisLogin,
  usuarios: UsuarioMock[]
): SessaoAutenticada {
  const emailNormalizado = credenciais.email.trim().toLowerCase();

  if (!validarEmail(emailNormalizado)) {
    throw new ErroAutenticacao("USUARIO_NAO_ENCONTRADO", "E-mail informado e invalido.");
  }

  const usuario = usuarios.find(
    (item) => item.email.trim().toLowerCase() === emailNormalizado
  );

  if (!usuario) {
    throw new ErroAutenticacao("USUARIO_NAO_ENCONTRADO", "Usuario nao encontrado.");
  }

  if (!usuario.ativo) {
    throw new ErroAutenticacao("USUARIO_INATIVO", "Usuario inativo para autenticacao.");
  }

  if (usuario.senha !== credenciais.senha) {
    throw new ErroAutenticacao("SENHA_INVALIDA", "Senha invalida.");
  }

  return {
    token: gerarToken(usuario),
    autenticadoEm: new Date("2026-05-11T00:00:00.000Z").toISOString(),
    usuario: {
      id: usuario.id,
      nome: usuario.nome,
      email: usuario.email,
      role: usuario.role
    }
  };
}
