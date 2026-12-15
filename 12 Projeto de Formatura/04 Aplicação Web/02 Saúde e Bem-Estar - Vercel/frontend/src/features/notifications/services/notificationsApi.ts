import { notificationsEndpoints } from "@/services/endpoints/dashboard/notifications";
import type { NotificationDto, NotificationsQueryParams } from "@/types/api";
import type { Identifier } from "@/types/global";
import type { NotificationModel } from "@/types/models";
import {
  firstDefined,
  toArray,
  toBoolean,
  toStringValue,
} from "@/lib/transformers/serviceTransformers";

function toIdentifier(value: unknown, fallback: Identifier = ""): Identifier {
  if (typeof value === "number" && Number.isFinite(value)) return value;
  if (typeof value === "string" && value.trim()) return value;
  return fallback;
}

export const notificationsApi = {
  async list(params: NotificationsQueryParams = {}) {
    return notificationsEndpoints.list(params);
  },

  async getSummary(params: NotificationsQueryParams = {}) {
    return notificationsEndpoints.getSummary(params);
  },

  async markAsRead(id: Identifier) {
    return notificationsEndpoints.markAsRead(id);
  },

  async markAllRead() {
    return notificationsEndpoints.markAllRead();
  },

  async clearRead() {
    return notificationsEndpoints.clearRead();
  },
};

export function normalizeNotification(item: NotificationDto = {}): NotificationModel {
  const type = toStringValue(firstDefined(item.type, item.tipo), "sistema");
  const category = toStringValue(
    firstDefined(item.category, item.categoria, type.split(".")[0]),
    "produto"
  );

  return {
    id: toIdentifier(firstDefined(item.id, item._id, "")),
    category,
    title: toStringValue(firstDefined(item.title, item.titulo, "Notificacao")),
    message: toStringValue(firstDefined(item.message, item.mensagem)),
    type,
    sourceModule: toStringValue(firstDefined(item.sourceModule, item.origem_modulo), category),
    sourceId: firstDefined(item.sourceId, item.origem_id) != null
      ? toIdentifier(firstDefined(item.sourceId, item.origem_id, ""))
      : null,
    read: toBoolean(firstDefined(item.read, item.lida), false),
    createdAt: toStringValue(firstDefined(item.createdAt, item.data_envio)),
    raw: item,
  };
}

export function normalizeNotifications(items: unknown[] = []): NotificationModel[] {
  return toArray<NotificationDto>(items).map(normalizeNotification);
}
