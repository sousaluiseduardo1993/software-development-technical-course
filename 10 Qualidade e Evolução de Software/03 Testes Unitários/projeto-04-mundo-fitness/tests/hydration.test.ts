import { hidratacaoBaseMock } from "../src/mocks/hydration.mock";
import { calcularProgressoHidratacao } from "../src/services/hydration";

describe("calcularProgressoHidratacao", () => {
  it("deve calcular progresso corretamente quando consumo esta abaixo da meta", () => {
    const resultado = calcularProgressoHidratacao(hidratacaoBaseMock);

    expect(resultado).toEqual({
      metaDiariaMl: 2500,
      consumidoMl: 1800,
      restanteMl: 700,
      percentual: 72,
      status: "abaixo-da-meta"
    });
  });

  it("deve marcar meta atingida quando consumo for igual a meta", () => {
    const resultado = calcularProgressoHidratacao({
      metaDiariaMl: 2000,
      consumidoMl: 2000
    });

    expect(resultado.status).toBe("meta-atingida");
    expect(resultado.restanteMl).toBe(0);
    expect(resultado.percentual).toBe(100);
  });

  it("deve marcar acima da meta quando consumo ultrapassar o objetivo", () => {
    const resultado = calcularProgressoHidratacao({
      metaDiariaMl: 2000,
      consumidoMl: 2300
    });

    expect(resultado.status).toBe("acima-da-meta");
    expect(resultado.restanteMl).toBe(0);
    expect(resultado.percentual).toBe(115);
  });
});
