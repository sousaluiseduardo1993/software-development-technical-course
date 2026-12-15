import {
  addNotification,
  clone,
  ensureEntityFound,
  findById,
  mockDb,
  nextId,
  removeById,
} from "@/services/api/devBypassMock/context";
import type {
  AgendaRecord,
  HabitRecord,
  MealRecord,
  WorkoutRecord,
} from "@/services/api/devBypassMock/context";

type HabitPayload = Partial<Pick<HabitRecord, "titulo" | "horario" | "ativo">>;
type MealPayload = Partial<
  Pick<MealRecord, "titulo" | "tipo_refeicao" | "calorias" | "data_hora" | "descricao" | "observacao">
>;
type WorkoutPayload = Partial<
  Pick<WorkoutRecord, "tipo" | "grupo_muscular" | "duracao_min" | "data_hora" | "observacao">
>;
type AgendaPayload = Partial<
  Pick<AgendaRecord, "titulo" | "descricao" | "data_evento" | "hora_evento">
>;

type EntityPayload = HabitPayload & MealPayload & WorkoutPayload & AgendaPayload;

function asPayload(value: unknown): EntityPayload {
  return typeof value === "object" && value !== null ? (value as EntityPayload) : {};
}

function handleHabits(path: string, method: string, payload: EntityPayload) {
  if (path === "/habitos" && method === "GET") {
    return clone(mockDb.habitos);
  }

  if (path === "/habitos" && method === "POST") {
    const created: HabitRecord = {
      id: nextId("hab"),
      titulo: String(payload.titulo || ""),
      horario: String(payload.horario || ""),
      ativo: Boolean(payload.ativo),
    };
    mockDb.habitos.unshift(created);
    addNotification({
      title: "Novo registro",
      message: "habitos atualizado com sucesso.",
      categoria: "produto",
    });
    return clone(created);
  }

  const match = path.match(/^\/habitos\/([^/]+)$/);
  if (!match) return null;

  const id = match[1] || "";
  const current = findById(mockDb.habitos, id);
  ensureEntityFound(current, "habitos");

  if (method === "PUT") {
    if (payload.titulo !== undefined) current.titulo = String(payload.titulo);
    if (payload.horario !== undefined) current.horario = String(payload.horario);
    if (payload.ativo !== undefined) current.ativo = Boolean(payload.ativo);

    addNotification({
      title: "Registro atualizado",
      message: "Item de habitos foi atualizado.",
      categoria: "produto",
    });
    return clone(current);
  }

  if (method === "DELETE") {
    removeById(mockDb.habitos, id);
    addNotification({
      title: "Registro removido",
      message: "Item de habitos foi removido.",
      categoria: "produto",
    });
    return { success: true };
  }

  return null;
}

function handleMeals(path: string, method: string, payload: EntityPayload) {
  if (path === "/refeicoes" && method === "GET") {
    return clone(mockDb.refeicoes);
  }

  if (path === "/refeicoes" && method === "POST") {
    const created: MealRecord = {
      id: nextId("meal"),
      titulo: String(payload.titulo || ""),
      tipo_refeicao: String(payload.tipo_refeicao || ""),
      calorias: Number(payload.calorias || 0),
      data_hora: String(payload.data_hora || ""),
      descricao: String(payload.descricao || ""),
      observacao: String(payload.observacao || ""),
    };
    mockDb.refeicoes.unshift(created);
    addNotification({
      title: "Novo registro",
      message: "refeicoes atualizado com sucesso.",
      categoria: "produto",
    });
    return clone(created);
  }

  const match = path.match(/^\/refeicoes\/([^/]+)$/);
  if (!match) return null;

  const id = match[1] || "";
  const current = findById(mockDb.refeicoes, id);
  ensureEntityFound(current, "refeicoes");

  if (method === "PUT") {
    if (payload.titulo !== undefined) current.titulo = String(payload.titulo);
    if (payload.tipo_refeicao !== undefined) {
      current.tipo_refeicao = String(payload.tipo_refeicao);
    }
    if (payload.calorias !== undefined) current.calorias = Number(payload.calorias || 0);
    if (payload.data_hora !== undefined) current.data_hora = String(payload.data_hora);
    if (payload.descricao !== undefined) current.descricao = String(payload.descricao);
    if (payload.observacao !== undefined) current.observacao = String(payload.observacao);

    addNotification({
      title: "Registro atualizado",
      message: "Item de refeicoes foi atualizado.",
      categoria: "produto",
    });
    return clone(current);
  }

  if (method === "DELETE") {
    removeById(mockDb.refeicoes, id);
    addNotification({
      title: "Registro removido",
      message: "Item de refeicoes foi removido.",
      categoria: "produto",
    });
    return { success: true };
  }

  return null;
}

function handleWorkouts(path: string, method: string, payload: EntityPayload) {
  if (path === "/treinos" && method === "GET") {
    return clone(mockDb.treinos);
  }

  if (path === "/treinos" && method === "POST") {
    const created: WorkoutRecord = {
      id: nextId("workout"),
      tipo: String(payload.tipo || ""),
      grupo_muscular: String(payload.grupo_muscular || ""),
      duracao_min: Number(payload.duracao_min || 0),
      data_hora: String(payload.data_hora || ""),
      observacao: String(payload.observacao || ""),
    };
    mockDb.treinos.unshift(created);
    addNotification({
      title: "Novo registro",
      message: "treinos atualizado com sucesso.",
      categoria: "produto",
    });
    return clone(created);
  }

  const match = path.match(/^\/treinos\/([^/]+)$/);
  if (!match) return null;

  const id = match[1] || "";
  const current = findById(mockDb.treinos, id);
  ensureEntityFound(current, "treinos");

  if (method === "PUT") {
    if (payload.tipo !== undefined) current.tipo = String(payload.tipo);
    if (payload.grupo_muscular !== undefined) {
      current.grupo_muscular = String(payload.grupo_muscular);
    }
    if (payload.duracao_min !== undefined) current.duracao_min = Number(payload.duracao_min || 0);
    if (payload.data_hora !== undefined) current.data_hora = String(payload.data_hora);
    if (payload.observacao !== undefined) current.observacao = String(payload.observacao);

    addNotification({
      title: "Registro atualizado",
      message: "Item de treinos foi atualizado.",
      categoria: "produto",
    });
    return clone(current);
  }

  if (method === "DELETE") {
    removeById(mockDb.treinos, id);
    addNotification({
      title: "Registro removido",
      message: "Item de treinos foi removido.",
      categoria: "produto",
    });
    return { success: true };
  }

  return null;
}

function handleAgenda(path: string, method: string, payload: EntityPayload) {
  if (path === "/agenda" && method === "GET") {
    return clone(mockDb.agenda);
  }

  if (path === "/agenda" && method === "POST") {
    const created: AgendaRecord = {
      id: nextId("agenda"),
      titulo: String(payload.titulo || ""),
      descricao: String(payload.descricao || ""),
      data_evento: String(payload.data_evento || ""),
      hora_evento: String(payload.hora_evento || ""),
    };
    mockDb.agenda.unshift(created);
    addNotification({
      title: "Novo registro",
      message: "agenda atualizado com sucesso.",
      categoria: "produto",
    });
    return clone(created);
  }

  const match = path.match(/^\/agenda\/([^/]+)$/);
  if (!match) return null;

  const id = match[1] || "";
  const current = findById(mockDb.agenda, id);
  ensureEntityFound(current, "agenda");

  if (method === "PUT") {
    if (payload.titulo !== undefined) current.titulo = String(payload.titulo);
    if (payload.descricao !== undefined) current.descricao = String(payload.descricao);
    if (payload.data_evento !== undefined) current.data_evento = String(payload.data_evento);
    if (payload.hora_evento !== undefined) current.hora_evento = String(payload.hora_evento);

    addNotification({
      title: "Registro atualizado",
      message: "Item de agenda foi atualizado.",
      categoria: "produto",
    });
    return clone(current);
  }

  if (method === "DELETE") {
    removeById(mockDb.agenda, id);
    addNotification({
      title: "Registro removido",
      message: "Item de agenda foi removido.",
      categoria: "produto",
    });
    return { success: true };
  }

  return null;
}

export function handleCrudCollection(path: string, method: string, body: unknown) {
  const payload = asPayload(body);

  const habitsResponse = handleHabits(path, method, payload);
  if (habitsResponse !== null) return habitsResponse;

  const mealsResponse = handleMeals(path, method, payload);
  if (mealsResponse !== null) return mealsResponse;

  const workoutsResponse = handleWorkouts(path, method, payload);
  if (workoutsResponse !== null) return workoutsResponse;

  const agendaResponse = handleAgenda(path, method, payload);
  if (agendaResponse !== null) return agendaResponse;

  return null;
}
