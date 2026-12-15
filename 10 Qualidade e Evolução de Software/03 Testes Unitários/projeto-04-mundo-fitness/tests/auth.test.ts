import { usuariosMock } from "../src/mocks/authUsers.mock";
import { autenticarUsuario, ErroAutenticacao } from "../src/services/auth";

describe("autenticarUsuario", () => {
  it("deve autenticar com sucesso quando as credenciais sao validas", () => {
    const sessao = autenticarUsuario(
      {
        email: "usuario-16@example.com",
        senha: "Demo!Local0003.X"
      },
      usuariosMock
    );

    expect(sessao.usuario).toEqual({
      id: "usr_001",
      nome: "Ana Personal",
      email: "usuario-16@example.com",
      role: "admin"
    });
    expect(sessao.token).toMatch(/^[A-Za-z0-9_-]+$/);
    expect(sessao.autenticadoEm).toBe("2026-05-11T00:00:00.000Z");
  });

  it("deve retornar erro controlado quando a senha e invalida", () => {
    try {
      autenticarUsuario(
        {
          email: "usuario-16@example.com",
          senha: "Demo!Local0004.X"
        },
        usuariosMock
      );
      throw new Error("Era esperado erro para senha invalida.");
    } catch (erro) {
      expect(erro).toBeInstanceOf(ErroAutenticacao);
      if (erro instanceof ErroAutenticacao) {
        expect(erro.codigo).toBe("SENHA_INVALIDA");
        expect(erro.message).toBe("Senha invalida.");
      }
    }
  });

  it("deve bloquear autenticacao de usuario inativo", () => {
    try {
      autenticarUsuario(
        {
          email: "usuario-17@example.com",
          senha: "Demo!Local0005.X"
        },
        usuariosMock
      );
      throw new Error("Era esperado erro para usuario inativo.");
    } catch (erro) {
      expect(erro).toBeInstanceOf(ErroAutenticacao);
      if (erro instanceof ErroAutenticacao) {
        expect(erro.codigo).toBe("USUARIO_INATIVO");
        expect(erro.message).toBe("Usuario inativo para autenticacao.");
      }
    }
  });
});
