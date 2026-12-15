import argon2 from "argon2";
import bcrypt from "bcrypt";

export const PASSWORD_MIN_LENGTH = 6;
export const PASSWORD_MAX_LENGTH = 72;

const ARGON2_OPTIONS = Object.freeze({
  type: argon2.argon2id,
  memoryCost: 19_456,
  timeCost: 2,
  parallelism: 1,
});

export async function hashPassword(password) {
  return argon2.hash(String(password), ARGON2_OPTIONS);
}

export async function verifyPassword(hash, password) {
  const normalizedHash = String(hash || "");
  if (!normalizedHash || !password) return false;
  if (normalizedHash.startsWith("$argon2")) {
    return argon2.verify(normalizedHash, String(password));
  }
  if (/^\$2[aby]\$/.test(normalizedHash)) {
    return bcrypt.compare(String(password), normalizedHash);
  }
  return false;
}

export function passwordHashNeedsUpgrade(hash) {
  return !String(hash || "").startsWith("$argon2id$");
}
