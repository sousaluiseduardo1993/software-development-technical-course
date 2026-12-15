type StorageNormalizer<TValue> = (value: unknown) => TValue;

function resolveLocalStorage(): Storage | null {
  if (typeof window === "undefined") return null;

  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

export function readLocalStorageItem(key: string, fallback = ""): string {
  if (!key) return fallback;
  const storage = resolveLocalStorage();
  if (!storage) return fallback;

  try {
    return storage.getItem(key) || fallback;
  } catch {
    return fallback;
  }
}

export function writeLocalStorageItem(key: string, value: string): boolean {
  if (!key) return false;
  const storage = resolveLocalStorage();
  if (!storage) return false;

  try {
    storage.setItem(key, value);
    return true;
  } catch {
    return false;
  }
}

export function removeLocalStorageItem(key: string): boolean {
  if (!key) return false;
  const storage = resolveLocalStorage();
  if (!storage) return false;

  try {
    storage.removeItem(key);
    return true;
  } catch {
    return false;
  }
}

export function migrateLocalStorageItem(targetKey: string, legacyKey: string): boolean {
  if (!targetKey || !legacyKey || targetKey === legacyKey) return false;

  const currentValue = readLocalStorageItem(targetKey, "");
  if (currentValue) {
    removeLocalStorageItem(legacyKey);
    return true;
  }

  const legacyValue = readLocalStorageItem(legacyKey, "");
  if (!legacyValue || !writeLocalStorageItem(targetKey, legacyValue)) return false;

  removeLocalStorageItem(legacyKey);
  return true;
}

export function readLocalStorageJson<TValue>(
  key: string,
  fallback: TValue,
  normalizeValue: StorageNormalizer<TValue>
): TValue {
  const rawValue = readLocalStorageItem(key, "");
  if (!rawValue) return fallback;

  try {
    const parsed: unknown = JSON.parse(rawValue);
    return normalizeValue(parsed);
  } catch {
    return fallback;
  }
}

export function writeLocalStorageJson<TValue>(key: string, value: TValue): boolean {
  try {
    return writeLocalStorageItem(key, JSON.stringify(value));
  } catch {
    return false;
  }
}

