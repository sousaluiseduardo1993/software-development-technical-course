function formatarValorFatura(valorCentavos, moeda) {
  const centavos = Number(valorCentavos || 0);
  const valor = centavos / 100;

  try {
    return new Intl.NumberFormat("pt-BR", {
      style: "currency",
      currency: String(moeda || "BRL").toUpperCase(),
    }).format(valor);
  } catch {
    return `R$ ${valor.toFixed(2)}`;
  }
}

function parseJsonFlex(valor, fallback) {
  if (valor == null) return fallback;
  if (typeof valor === "object") return valor;
  if (typeof valor !== "string") return fallback;

  try {
    return JSON.parse(valor);
  } catch {
    return fallback;
  }
}

export function mapearConta(data = {}, jtiAtual = "") {
  const usuario = data.usuario || {};
  const plano = data.plano || {};

  const canais = parseJsonFlex(data.preferencias?.canais_json, { push: true, email: true, sms: false });
  const categorias = parseJsonFlex(data.preferencias?.categorias_json, {
    habitos: true,
    refeicoes: true,
    treinos: true,
    agenda: true,
    cobranca: true,
    produto: true,
  });
  const quota = parseJsonFlex(plano.quota_json, { habitos: 50, refeicoes: 200, treinos: 60, agenda: 100 });
  const uso = parseJsonFlex(plano.uso_json, { habitos: 0, refeicoes: 0, treinos: 0, agenda: 0 });

  const mascaraMetodo = data.cobrancaPerfil?.metodo_pagamento_mascara || null;

  return {
    perfil: {
      nome: String(usuario.nome || ""),
      email: String(usuario.email || ""),
      telefone: String(usuario.telefone || ""),
      idioma: String(usuario.idioma || "pt-BR"),
      fuso_horario: String(usuario.fuso_horario || "America/Sao_Paulo"),
    },
    plano: {
      nivel: String(plano.nivel || "free"),
      ciclo: String(plano.ciclo || "monthly"),
      status: String(plano.status || "active"),
      fim_teste: plano.fim_teste || null,
      quota,
      uso,
    },
    notificacoes: {
      canais,
      categorias,
      frequencia: String(data.preferencias?.frequencia || "instant"),
    },
    cobranca: {
      metodo_pagamento: mascaraMetodo
        ? { mascara: mascaraMetodo, mask: mascaraMetodo }
        : null,
      faturas: (data.faturas || []).map((f) => ({
        id: Number(f.id),
        data_fatura: f.data_fatura,
        valor_centavos: Number(f.valor_centavos || 0),
        valor: formatarValorFatura(f.valor_centavos, f.moeda),
        amount: formatarValorFatura(f.valor_centavos, f.moeda),
        moeda: String(f.moeda || "BRL"),
        status: String(f.status || "pending"),
        descricao: String(f.descricao || ""),
      })),
    },
    seguranca: {
      email_pendente: usuario.email_pendente || null,
      sessoes: (data.sessoes || []).map((s) => ({
        id: Number(s.id),
        dispositivo: s.dispositivo || "Dispositivo",
        navegador: s.navegador || "",
        ip: s.ip || "",
        ultimo_acesso: s.ultimo_acesso || null,
        ativa: !s.revogada_em,
        atual: Boolean(jtiAtual) && String(s.jti || "") === String(jtiAtual),
      })),
      auditoria_login: (data.auditoria || []).map((a) => ({
        id: Number(a.id),
        dispositivo: a.dispositivo || "Dispositivo",
        localizacao: a.localizacao || "Local desconhecido",
        status: a.status || "OK",
        data_login: a.data_login || null,
      })),
    },
  };
}
