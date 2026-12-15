import assert from "node:assert/strict";
import test from "node:test";
import { validarTrocaSenha } from "../src/features/conta/validators/conta.validators.js";
import { PASSWORD_MAX_LENGTH, PASSWORD_MIN_LENGTH } from "../src/shared/security/password.js";

test("password policy accepts 6 to 72 characters", () => {
  assert.equal(PASSWORD_MIN_LENGTH, 6);
  assert.equal(PASSWORD_MAX_LENGTH, 72);

  assert.throws(
    () => validarTrocaSenha({ senha_atual: "atual", nova_senha: "12345" }),
    (error) => error?.codigo === "VALIDACAO_SENHA"
  );
  assert.equal(validarTrocaSenha({ senha_atual: "atual", nova_senha: "123456" }).novaSenha, "123456");
  assert.equal(
    validarTrocaSenha({ senha_atual: "atual", nova_senha: "x".repeat(72) }).novaSenha.length,
    72
  );
  assert.throws(
    () => validarTrocaSenha({ senha_atual: "atual", nova_senha: "x".repeat(73) }),
    (error) => error?.codigo === "VALIDACAO_SENHA"
  );
});
