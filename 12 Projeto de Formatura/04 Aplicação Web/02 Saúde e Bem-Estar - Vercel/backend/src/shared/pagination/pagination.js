import { parsePositiveInt } from "#shared/parsing/parse.js";

export function paginacaoDaQuery(query = {}, limitePadrao = 50, limiteMaximo = 200) {
  const paginaInformada = query.pagina != null && String(query.pagina).trim() !== "";
  const limiteInformado = query.limite != null && String(query.limite).trim() !== "";

  if (!paginaInformada && !limiteInformado) {
    return { usarPaginacao: false, pagina: 1, limite: null, offset: null };
  }

  const pagina = paginaInformada ? parsePositiveInt(query.pagina, { field: "pagina" }) : 1;
  const limiteBase = limiteInformado
    ? parsePositiveInt(query.limite, { field: "limite" })
    : parsePositiveInt(limitePadrao, { field: "limite" });

  const limite = Math.min(limiteBase, limiteMaximo);
  const offset = (pagina - 1) * limite;

  return { usarPaginacao: true, pagina, limite, offset };
}