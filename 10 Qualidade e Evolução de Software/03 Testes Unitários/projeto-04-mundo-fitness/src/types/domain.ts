export type PerfilUsuario = "admin" | "usuario";

export type CredenciaisLogin = {
  email: string;
  senha: string;
};

export type UsuarioMock = {
  id: string;
  nome: string;
  email: string;
  senha: string;
  role: PerfilUsuario;
  ativo: boolean;
};

export type SessaoAutenticada = {
  token: string;
  autenticadoEm: string;
  usuario: {
    id: string;
    nome: string;
    email: string;
    role: PerfilUsuario;
  };
};

export type CodigoErroAutenticacao =
  | "USUARIO_NAO_ENCONTRADO"
  | "SENHA_INVALIDA"
  | "USUARIO_INATIVO";

export type ProgressoHidratacaoEntrada = {
  metaDiariaMl: number;
  consumidoMl: number;
};

export type StatusHidratacao = "abaixo-da-meta" | "meta-atingida" | "acima-da-meta";

export type ResumoHidratacao = {
  metaDiariaMl: number;
  consumidoMl: number;
  restanteMl: number;
  percentual: number;
  status: StatusHidratacao;
};
