import { validarCampoObrigatorio, validarEmail } from "../src/utils/validators";

describe("validators", () => {
  it("deve validar e-mail corretamente em formato valido", () => {
    expect(validarEmail("usuario-18@example.com")).toBe(true);
  });

  it("deve rejeitar e-mail invalido", () => {
    expect(validarEmail("usuario-sem-arroba.com")).toBe(false);
  });

  it("deve rejeitar campo obrigatorio vazio", () => {
    expect(validarCampoObrigatorio("")).toBe(false);
    expect(validarCampoObrigatorio("   ")).toBe(false);
    expect(validarCampoObrigatorio(null)).toBe(false);
    expect(validarCampoObrigatorio(undefined)).toBe(false);
  });
});
