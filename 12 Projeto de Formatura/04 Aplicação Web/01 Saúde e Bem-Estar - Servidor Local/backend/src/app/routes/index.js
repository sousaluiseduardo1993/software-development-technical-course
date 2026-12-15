import { criarRotasAutenticacao } from "#features/autenticacao/routes/autenticacao.routes.js";
import { criarRotasConta } from "#features/conta/routes/conta.routes.js";
import { criarRotasHabitos } from "#features/habitos/routes/habitos.routes.js";
import { criarRotasRefeicoes } from "#features/refeicoes/routes/refeicoes.routes.js";
import { criarRotasTreinos } from "#features/treinos/routes/treinos.routes.js";
import { criarRotasHidratacao } from "#features/hidratacao/routes/hidratacao.routes.js";
import { criarRotasAgenda } from "#features/agenda/routes/agenda.routes.js";
import { criarRotasNotificacoes } from "#features/notificacoes/routes/notificacoes.routes.js";
import { criarRotasExportacao } from "#features/exportacao/routes/exportacao.routes.js";
import { criarRotasInterno } from "#features/interno/routes/interno.routes.js";
import { criarRotasAdmin } from "#features/admin/routes/admin.routes.js";
import { criarRateLimiterAutenticacao, criarRateLimiterInterno } from "#app/middlewares/rate-limit.js";

export function registrarRotas(app, container) {
  const rateLimiterAuth = criarRateLimiterAutenticacao();
  const rateLimiterInterno = criarRateLimiterInterno();

  app.use("/autenticacao", rateLimiterAuth, criarRotasAutenticacao(container));
  app.use("/conta", criarRotasConta(container));
  app.use("/habitos", criarRotasHabitos(container));
  app.use("/refeicoes", criarRotasRefeicoes(container));
  app.use("/treinos", criarRotasTreinos(container));
  app.use("/hidratacao", criarRotasHidratacao(container));
  app.use("/agenda", criarRotasAgenda(container));
  app.use("/notificacoes", criarRotasNotificacoes(container));
  app.use("/exportacao", criarRotasExportacao(container));
  app.use("/admin", criarRotasAdmin(container));
  app.use("/interno", rateLimiterInterno, criarRotasInterno(container));
}
