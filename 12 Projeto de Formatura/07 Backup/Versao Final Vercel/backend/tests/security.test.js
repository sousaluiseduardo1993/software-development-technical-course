import assert from "node:assert/strict";
import test from "node:test";
import bcrypt from "bcrypt";
import {
  hashPassword,
  passwordHashNeedsUpgrade,
  verifyPassword,
} from "../src/shared/security/password.js";
test("new passwords use Argon2id and legacy bcrypt hashes remain compatible", async () => {
  const credentialFixture = "Senha-de-teste-segura-2026";
  const argonHash = await hashPassword(credentialFixture);
  assert.match(argonHash, /^\$argon2id\$/);
  assert.equal(await verifyPassword(argonHash, credentialFixture), true);
  assert.equal(await verifyPassword(argonHash, "senha-incorreta"), false);
  assert.equal(passwordHashNeedsUpgrade(argonHash), false);

  const legacyHash = await bcrypt.hash(credentialFixture, 4);
  assert.equal(await verifyPassword(legacyHash, credentialFixture), true);
  assert.equal(passwordHashNeedsUpgrade(legacyHash), true);
});
