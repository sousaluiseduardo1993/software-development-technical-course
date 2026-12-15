import bcrypt from "bcryptjs";
import { createHttpError } from "../utils/httpError.js";
import { signAuthToken } from "../utils/jwt.js";
import { createUser, findUserByEmail, findUserById } from "../repositories/userRepository.js";
import { toPublicUser } from "../models/userModel.js";
import { normalizeEmail, parseRequiredText } from "../utils/validators.js";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function validateRegisterPayload(payload) {
  const nome = parseRequiredText(payload.nome, "Nome");
  const email = normalizeEmail(payload.email);
  const senha = String(payload.senha || "");

  if (nome.length < 2) {
    throw createHttpError(400, "Nome deve ter pelo menos 2 caracteres.");
  }

  if (!EMAIL_PATTERN.test(email)) {
    throw createHttpError(400, "Email invalido.");
  }

  if (senha.length < 6) {
    throw createHttpError(400, "Senha deve ter pelo menos 6 caracteres.");
  }

  return { nome, email, senha };
}

function validateLoginPayload(payload) {
  const email = normalizeEmail(payload.email);
  const senha = parseRequiredText(payload.senha, "Senha");

  if (!EMAIL_PATTERN.test(email)) {
    throw createHttpError(400, "Email invalido.", "INVALID_EMAIL");
  }

  return { email, senha };
}

function buildAuthResponse(user) {
  const publicUser = toPublicUser(user);
  const token = signAuthToken({
    sub: publicUser.id,
    email: publicUser.email
  });

  return {
    token,
    user: publicUser
  };
}

export async function registerUser(payload) {
  const { nome, email, senha } = validateRegisterPayload(payload);
  const existingUser = await findUserByEmail(email);

  if (existingUser) {
    throw createHttpError(409, "Email ja cadastrado.", "EMAIL_ALREADY_EXISTS");
  }

  const senhaHash = await bcrypt.hash(senha, 10);
  const newUser = await createUser({ nome, email, senhaHash });
  return buildAuthResponse(newUser);
}

export async function loginUser(payload) {
  const { email, senha } = validateLoginPayload(payload);
  const user = await findUserByEmail(email);

  if (!user) {
    throw createHttpError(401, "Email ou senha invalidos.", "INVALID_CREDENTIALS");
  }

  const passwordMatches = await bcrypt.compare(senha, user.senhaHash);
  if (!passwordMatches) {
    throw createHttpError(401, "Email ou senha invalidos.", "INVALID_CREDENTIALS");
  }

  return buildAuthResponse(user);
}

export async function getUserProfile(userId) {
  const user = await findUserById(userId);
  if (!user) {
    throw createHttpError(404, "Usuario nao encontrado.", "USER_NOT_FOUND");
  }
  return toPublicUser(user);
}
