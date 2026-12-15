import type { Identifier } from "@/types/global";

export type AgendaModel = {
  id: string;
  title: string;
  description: string;
  date: string;
  time: string;
  raw: unknown;
};

export type HabitModel = {
  id: string;
  title: string;
  time: string;
  active: boolean;
  raw: unknown;
};

export type MealModel = {
  id: string;
  title: string;
  type: string;
  calories: number;
  dateTime: string;
  description: string;
  notes: string;
  raw: unknown;
};

export type WorkoutModel = {
  id: string;
  type: string;
  muscleGroup: string;
  durationMin: number;
  dateTime: string;
  notes: string;
  raw: unknown;
};

export type HydrationModel = {
  goalMl: number;
  consumedMl: number;
  date: string;
  raw: unknown;
};

export type NotificationModel = {
  id: Identifier;
  category: string;
  title: string;
  message: string;
  type: string;
  sourceModule: string;
  sourceId: Identifier | null;
  read: boolean;
  createdAt: string;
  raw: unknown;
};

export type NotificationSummaryModel = {
  unreadCount: number;
  raw: unknown;
};
