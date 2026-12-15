import type { Identifier } from "@/types/global";

type CrudEndpoints<TEntity, TPayload, TId extends Identifier | string> = {
  list: () => Promise<TEntity[]>;
  create: (payload: TPayload) => Promise<TEntity>;
  update: (id: TId, payload: TPayload) => Promise<TEntity>;
  remove: (id: TId) => Promise<unknown>;
  bulkRemove?: (ids: TId[]) => Promise<{ success?: boolean }>;
};

export function createCrudService<
  TEntity,
  TPayload,
  TId extends Identifier | string = Identifier
>(endpoints: CrudEndpoints<TEntity, TPayload, TId>) {
  return {
    async list() {
      return endpoints.list();
    },

    async create(payload: TPayload) {
      return endpoints.create(payload);
    },

    async update(id: TId, payload: TPayload) {
      return endpoints.update(id, payload);
    },

    async remove(id: TId) {
      return endpoints.remove(id);
    },

    async bulkRemove(ids: TId[] = []) {
      if (typeof endpoints.bulkRemove === "function") {
        return endpoints.bulkRemove(ids);
      }
      await Promise.all(ids.map((id) => endpoints.remove(id)));
      return { success: true };
    },
  };
}

