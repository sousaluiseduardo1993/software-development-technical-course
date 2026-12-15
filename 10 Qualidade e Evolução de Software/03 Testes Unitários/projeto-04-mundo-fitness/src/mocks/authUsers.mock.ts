import type { UsuarioMock } from "../types/domain";

export const usuariosMock: UsuarioMock[] = [
  {
    id: "usr_001",
    nome: "Ana Personal",
    email: "usuario-16@example.com",
    senha: "Demo!Local0003.X",
    role: "admin",
    ativo: true
  },
  {
    id: "usr_002",
    nome: "Carlos Runner",
    email: "usuario-17@example.com",
    senha: "Demo!Local0005.X",
    role: "usuario",
    ativo: false
  }
];
