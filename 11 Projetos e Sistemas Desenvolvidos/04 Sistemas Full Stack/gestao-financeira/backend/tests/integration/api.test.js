import bcrypt from "bcryptjs";
import request from "supertest";
import app from "../../src/app.js";
import pool from "../../src/config/db.js";

const TEST_PASSWORD = "Teste@123";

async function createTestUser() {
  const email = `vitest_${Date.now()}_${Math.floor(Math.random() * 100000)}@example.com`;
  const senhaHash = await bcrypt.hash(TEST_PASSWORD, 10);

  const [result] = await pool.query(
    "INSERT INTO users (nome, email, senha_hash) VALUES (?, ?, ?)",
    ["Usuario Vitest", email, senhaHash]
  );

  return { id: Number(result.insertId), email };
}

describe("API integration", () => {
  let userId;
  let userEmail;
  let authToken;
  let expenseCategoryId;

  beforeEach(async () => {
    const user = await createTestUser();
    userId = user.id;
    userEmail = user.email;

    const [categoryResult] = await pool.query(
      "INSERT INTO categories (nome, tipo, usuario_id) VALUES (?, ?, ?), (?, ?, ?)",
      ["Categoria Despesa", "despesa", userId, "Categoria Receita", "receita", userId]
    );

    expenseCategoryId = Number(categoryResult.insertId);

    await pool.query(
      `
        INSERT INTO transactions (descricao, valor, tipo, data_lancamento, usuario_id, categoria_id)
        VALUES (?, ?, ?, ?, ?, ?)
      `,
      ["Despesa de teste", 99.9, "despesa", "2026-03-10", userId, expenseCategoryId]
    );

    const loginResponse = await request(app).post("/api/auth/login").send({
      email: userEmail,
      senha: TEST_PASSWORD
    });

    authToken = loginResponse.body.token;
  });

  afterEach(async () => {
    if (userId) {
      await pool.query("DELETE FROM transactions WHERE usuario_id = ?", [userId]);
      await pool.query("DELETE FROM categories WHERE usuario_id = ?", [userId]);
      await pool.query("DELETE FROM users WHERE id = ?", [userId]);
    }

    userId = null;
    userEmail = null;
    authToken = null;
    expenseCategoryId = null;
  });

  afterAll(async () => {
    await pool.end();
  });

  test("GET /api/summary retorna 400 para datas invalidas", async () => {
    const response = await request(app)
      .get("/api/summary?startDate=2026-13-40&endDate=2026-13-41")
      .set("Authorization", `Bearer ${authToken}`);

    expect(response.status).toBe(400);
    expect(response.body.message).toContain("startDate");
  });

  test("GET /api/transactions retorna 400 para datas invalidas", async () => {
    const response = await request(app)
      .get("/api/transactions?startDate=2026-99-01&endDate=2026-99-31")
      .set("Authorization", `Bearer ${authToken}`);

    expect(response.status).toBe(400);
    expect(response.body.message).toContain("startDate");
  });

  test("POST /api/auth/login valida credenciais de sucesso e falha", async () => {
    const success = await request(app).post("/api/auth/login").send({
      email: userEmail,
      senha: TEST_PASSWORD
    });

    expect(success.status).toBe(200);
    expect(success.body.token).toBeTruthy();
    expect(success.body.user.email).toBe(userEmail);

    const fail = await request(app).post("/api/auth/login").send({
      email: userEmail,
      senha: "SenhaErrada123"
    });

    expect(fail.status).toBe(401);
    expect(fail.body.message).toBe("Email ou senha invalidos.");
  });

  test("rota protegida sem token retorna 401", async () => {
    const response = await request(app).get("/api/categories");

    expect(response.status).toBe(401);
    expect(response.body.message).toBe("Token de autenticacao ausente.");
  });

  test("nao permite alterar tipo de categoria com lancamentos vinculados", async () => {
    const response = await request(app)
      .put(`/api/categories/${expenseCategoryId}`)
      .set("Authorization", `Bearer ${authToken}`)
      .send({
        nome: "Categoria Despesa",
        tipo: "receita"
      });

    expect(response.status).toBe(409);
    expect(response.body.message).toBe(
      "Nao e permitido alterar o tipo de categoria com lancamentos vinculados."
    );
  });
});
