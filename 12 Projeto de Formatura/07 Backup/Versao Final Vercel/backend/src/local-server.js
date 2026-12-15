import { criarServidor } from "#app/server.js";
import { criarContainer } from "#app/container/index.js";
import { emProducao, env, validarAmbiente } from "#app/config/env.js";

const JOB_INTERVAL_MS = 5 * 60 * 1000;

validarAmbiente();

const container = criarContainer();
const app = criarServidor(container);

function iniciarJobLocalNotificacoes() {
  if (!env.enableNotificationJob || emProducao()) return null;

  let running = false;

  async function executar() {
    if (running) return;
    running = true;

    try {
      const resultado = await container.internoService.executarJobNotificacoes();
      if (resultado?.criadas) {
        container.logger.info(`Job local de notificacoes criou ${resultado.criadas} registro(s).`);
      }
    } catch (erro) {
      container.logger.error("Falha ao executar job local de notificacoes:", erro);
    } finally {
      running = false;
    }
  }

  void executar();
  const timer = setInterval(() => {
    void executar();
  }, JOB_INTERVAL_MS);

  if (typeof timer.unref === "function") {
    timer.unref();
  }

  container.logger.info("Job local de notificacoes habilitado com intervalo de 5 minutos.");
  return timer;
}

const notificacoesTimer = iniciarJobLocalNotificacoes();

function limparTimerNotificacoes() {
  if (notificacoesTimer) clearInterval(notificacoesTimer);
}

process.once("SIGINT", limparTimerNotificacoes);
process.once("SIGTERM", limparTimerNotificacoes);

app.listen(env.porta, () => {
  container.logger.info(`Servidor executando em http://localhost:${env.porta}`);
});
