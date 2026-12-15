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
import { criarRateLimiterInterno } from "#app/middlewares/rate-limit.js";

export function registrarRotas(app, container) {
  const rateLimiterInterno = criarRateLimiterInterno(container.pool);
  const api = "/api/v1";

  app.use(`${api}/autenticacao`, criarRotasAutenticacao(container));
  app.use(`${api}/conta`, criarRotasConta(container));
  app.use(`${api}/habitos`, criarRotasHabitos(container));
  app.use(`${api}/refeicoes`, criarRotasRefeicoes(container));
  app.use(`${api}/treinos`, criarRotasTreinos(container));
  app.use(`${api}/hidratacao`, criarRotasHidratacao(container));
  app.use(`${api}/agenda`, criarRotasAgenda(container));
  app.use(`${api}/notificacoes`, criarRotasNotificacoes(container));
  app.use(`${api}/exportacao`, criarRotasExportacao(container));
  app.use(`${api}/admin`, criarRotasAdmin(container));
  app.use(`${api}/interno`, rateLimiterInterno, criarRotasInterno(container));
}
