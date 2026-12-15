import type { Identifier } from "@/types/api/common";

export type AgendaDto = {
  id?: Identifier;
  _id?: Identifier;
  titulo?: string;
  title?: string;
  descricao?: string;
  description?: string;
  data_evento?: string;
  date?: string;
  hora_evento?: string;
  time?: string;
};

export type AgendaUpsertRequestDto = {
  titulo: string;
  descricao: string;
  data_evento: string;
  hora_evento: string;
};

export type HabitDto = {
  id?: Identifier;
  _id?: Identifier;
  titulo?: string;
  title?: string;
  horario?: string | null;
  time?: string | null;
  ativo?: boolean;
  active?: boolean;
};

export type HabitUpsertRequestDto = {
  titulo: string;
  horario: string | null;
  ativo: boolean;
};

export type MealDto = {
  id?: Identifier;
  _id?: Identifier;
  titulo?: string;
  title?: string;
  tipo_refeicao?: string;
  type?: string;
  calorias?: number;
  calories?: number;
  data_hora?: string | null;
  dateTime?: string | null;
  descricao?: string;
  description?: string;
  observacao?: string;
  notes?: string;
};

export type MealUpsertRequestDto = {
  titulo: string;
  tipo_refeicao: string;
  calorias: number;
  data_hora: string | null;
  descricao: string;
  observacao: string;
};

export type WorkoutDto = {
  id?: Identifier;
  _id?: Identifier;
  tipo?: string;
  type?: string;
  grupo_muscular?: string;
  muscleGroup?: string;
  duracao_min?: number;
  durationMin?: number;
  data_hora?: string | null;
  dateTime?: string | null;
  observacao?: string;
  notes?: string;
};

export type WorkoutUpsertRequestDto = {
  tipo: string;
  grupo_muscular: string;
  duracao_min: number;
  data_hora: string | null;
  observacao: string;
};

export type HydrationDto = {
  meta_diaria_ml?: number;
  goalMl?: number;
  consumido_ml?: number;
  consumedMl?: number;
  data?: string;
  date?: string;
};

export type HydrationGoalRequestDto = {
  meta_diaria_ml: number;
};

export type HydrationAmountRequestDto = {
  quantidade_ml: number;
};

export type NotificationDto = {
  id?: Identifier;
  _id?: Identifier;
  titulo?: string;
  title?: string;
  mensagem?: string;
  message?: string;
  tipo?: string;
  type?: string;
  categoria?: string;
  category?: string;
  origem_modulo?: string;
  sourceModule?: string;
  origem_id?: Identifier | null;
  sourceId?: Identifier | null;
  lida?: boolean;
  read?: boolean;
  data_envio?: string;
  createdAt?: string;
};

export type NotificationSummaryDto = {
  nao_lidas?: number;
  unreadCount?: number;
  unread?: number;
};

export type NotificationsQueryParams = {
  status?: string;
  categoria?: string;
  tipo?: string;
  pagina?: number;
  limite?: number;
};
