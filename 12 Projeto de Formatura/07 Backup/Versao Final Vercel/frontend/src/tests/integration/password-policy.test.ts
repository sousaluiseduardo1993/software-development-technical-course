import { describe, expect, it } from "vitest";
import {
  PASSWORD_MIN_LENGTH,
  validateRegisterForm,
  validateResetPasswordForm,
} from "@/features/auth/utils/schemas";

describe("password policy", () => {
  it("accepts passwords from 6 characters in registration", () => {
    expect(PASSWORD_MIN_LENGTH).toBe(6);
    expect(validateRegisterForm({ name: "Luis", email: "luis@example.com", password: "12345" }))
      .toContain("6 caracteres");
    expect(validateRegisterForm({ name: "Luis", email: "luis@example.com", password: "123456" }))
      .toBe("");
  });

  it("applies the same minimum to password reset", () => {
    expect(validateResetPasswordForm({
      token: "token",
      newPassword: "12345",
      confirmPassword: "12345",
    })).toContain("6 caracteres");
    expect(validateResetPasswordForm({
      token: "token",
      newPassword: "123456",
      confirmPassword: "123456",
    })).toBe("");
  });
});
