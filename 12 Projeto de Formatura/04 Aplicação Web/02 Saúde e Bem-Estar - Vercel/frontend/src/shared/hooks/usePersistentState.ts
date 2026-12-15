import { useCallback, useEffect, useState } from "react";
import type { Dispatch, SetStateAction } from "react";
import {
  migrateLocalStorageItem,
  readLocalStorageJson,
  writeLocalStorageJson,
} from "@/shared/utils/safeStorage";

type StorageValueNormalizer<TValue> = (value: unknown) => TValue;

function readStorageValue<TValue>(
  key: string,
  fallback: TValue,
  normalizeValue: StorageValueNormalizer<TValue>
): TValue {
  return readLocalStorageJson(key, fallback, normalizeValue);
}

export function usePersistentState<TValue>(
  storageKey: string,
  initialValue: TValue,
  normalizeValue: StorageValueNormalizer<TValue>,
  legacyStorageKey = ""
): [TValue, Dispatch<SetStateAction<TValue>>, () => void] {
  const [initialSnapshot] = useState(initialValue);
  const [value, setValue] = useState<TValue>(() => {
    migrateLocalStorageItem(storageKey, legacyStorageKey);
    return readStorageValue(storageKey, initialSnapshot, normalizeValue);
  });

  useEffect(() => {
    migrateLocalStorageItem(storageKey, legacyStorageKey);
    setValue(readStorageValue(storageKey, initialSnapshot, normalizeValue));
  }, [storageKey, legacyStorageKey, initialSnapshot, normalizeValue]);

  useEffect(() => {
    if (!storageKey) return;
    writeLocalStorageJson(storageKey, value);
  }, [storageKey, value]);

  const reset = useCallback(() => {
    setValue(initialSnapshot);
  }, [initialSnapshot]);

  return [value, setValue, reset];
}
