import { describe, expect, it, vi } from "vitest";
import { AuthService } from "../src/modules/auth/auth.service";
import type { AuthRepository } from "../src/modules/auth/auth.repository";

describe("AuthService", () => {
  it("deve falhar quando o email já existe", async () => {
    const repository = {
      findUserByEmail: vi.fn().mockResolvedValue({
        id: 1,
        name: "Luis",
        email: "usuario-24@example.com",
        passwordHash: "hash",
      }),
    } as unknown as AuthRepository;

    const service = new AuthService(repository);

    await expect(
      service.register({
        name: "Luis",
        email: "usuario-24@example.com",
        password: "123456",
      })
    ).rejects.toMatchObject({
      statusCode: 409,
    });
  });
});
