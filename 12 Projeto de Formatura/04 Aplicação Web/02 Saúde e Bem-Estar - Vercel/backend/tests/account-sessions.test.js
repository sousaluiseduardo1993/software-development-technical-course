import assert from "node:assert/strict";
import test from "node:test";
import { criarContaService } from "../src/features/conta/services/conta.service.js";

test("listagem identifica a sessao atual e revogacao individual a protege", async () => {
  let revocationCount = 0;
  const contaRepositorio = {
    listarSessoes: async () => [
      { id: 1, jti: "jti-atual", dispositivo: "Chrome", revogada_em: null },
      { id: 2, jti: "jti-outra", dispositivo: "Firefox", revogada_em: null },
    ],
    buscarSessaoAtivaPorId: async (_usuarioId, sessaoId) => ({
      id: sessaoId,
      jti: sessaoId === 1 ? "jti-atual" : "jti-outra",
    }),
    revogarSessao: async () => {
      revocationCount += 1;
      return 1;
    },
  };
  const service = criarContaService({ contaRepositorio, autenticacaoRepositorio: {} });

  const result = await service.listarSessoes(7, "jti-atual");
  assert.equal(result.sessoes[0].atual, true);
  assert.equal(result.sessoes[1].atual, false);

  await assert.rejects(
    service.revogarSessao(7, 1, "jti-atual"),
    (error) => error?.codigo === "SESSAO_ATUAL" && error?.status === 409
  );
  assert.equal(revocationCount, 0);

  await service.revogarSessao(7, 2, "jti-atual");
  assert.equal(revocationCount, 1);
});

test("encerrar outras sessoes preserva o jti atual", async () => {
  let receivedJti = "";
  const contaRepositorio = {
    revogarTodasSessoesExcetoJti: async (_usuarioId, jti) => {
      receivedJti = jti;
      return 3;
    },
  };
  const service = criarContaService({ contaRepositorio, autenticacaoRepositorio: {} });

  const result = await service.revogarTodasSessoes(7, "jti-atual");
  assert.equal(receivedJti, "jti-atual");
  assert.deepEqual(result, { revogadas: 3 });
});
