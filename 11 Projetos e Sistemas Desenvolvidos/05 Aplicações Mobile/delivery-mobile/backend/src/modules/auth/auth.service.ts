import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import type { SignOptions } from "jsonwebtoken";
import { env } from "../../config/env";
import { AppError } from "../../shared/errors/AppError";
import type { AuthenticatedUser } from "../../shared/types/api";
import type { LoginInput, RegisterInput } from "./auth.schemas";
import { AuthRepository } from "./auth.repository";

type AuthResult = {
  token: string;
  user: AuthenticatedUser;
};

export class AuthService {
  constructor(private readonly authRepository: AuthRepository) {}

  async register(input: RegisterInput): Promise<AuthResult> {
    const existingUser = await this.authRepository.findUserByEmail(input.email);
    if (existingUser) {
      throw new AppError("E-mail já cadastrado.", 409);
    }

    const passwordHash = await bcrypt.hash(input.password, 10);
    const user = await this.authRepository.createUser({
      name: input.name,
      email: input.email,
      passwordHash,
    });

    const token = this.createToken(user.id);
    return {
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
      },
    };
  }

  async login(input: LoginInput): Promise<AuthResult> {
    const user = await this.authRepository.findUserByEmail(input.email);
    if (!user) {
      throw new AppError("Credenciais inválidas.", 401);
    }

    const validPassword = await bcrypt.compare(input.password, user.passwordHash);
    if (!validPassword) {
      throw new AppError("Credenciais inválidas.", 401);
    }

    return {
      token: this.createToken(user.id),
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
      },
    };
  }

  async me(userId: number): Promise<AuthenticatedUser> {
    const user = await this.authRepository.findUserById(userId);
    if (!user) {
      throw new AppError("Usuário não encontrado.", 404);
    }

    return {
      id: user.id,
      name: user.name,
      email: user.email,
    };
  }

  private createToken(userId: number): string {
    const options: SignOptions = {
      subject: String(userId),
      expiresIn: env.jwtExpiresIn as SignOptions["expiresIn"],
    };

    return jwt.sign({}, env.jwtSecret, {
      ...options,
    });
  }
}
