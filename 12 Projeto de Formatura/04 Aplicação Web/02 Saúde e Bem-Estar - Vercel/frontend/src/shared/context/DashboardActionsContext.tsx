import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";

type DashboardDeleteHandler = () => void;

type DashboardActionsContextValue = {
  pendingCreateKey: string;
  requestCreate: (key: string) => void;
  clearPendingCreate: () => void;
  registerDeleteHandler: (key: string, handler: DashboardDeleteHandler) => () => void;
  runDeleteForKey: (key: string) => boolean;
};

const DashboardActionsContext = createContext<DashboardActionsContextValue | null>(null);

export function DashboardActionsProvider({
  children
}: {
  children: ReactNode;
}) {
  const [pendingCreateKey, setPendingCreateKey] = useState("");
  const deleteHandlersRef = useRef<Map<string, DashboardDeleteHandler>>(new Map());

  const requestCreate = useCallback((key: string) => {
    setPendingCreateKey(String(key || ""));
  }, []);

  const clearPendingCreate = useCallback(() => {
    setPendingCreateKey("");
  }, []);

  const registerDeleteHandler = useCallback((key: string, handler: DashboardDeleteHandler) => {
    if (!key || typeof handler !== "function") return () => {};

    deleteHandlersRef.current.set(key, handler);

    return () => {
      const currentHandler = deleteHandlersRef.current.get(key);
      if (currentHandler === handler) {
        deleteHandlersRef.current.delete(key);
      }
    };
  }, []);

  const runDeleteForKey = useCallback((key: string) => {
    const handler = deleteHandlersRef.current.get(key);
    if (!handler) return false;
    handler();
    return true;
  }, []);

  const value = useMemo<DashboardActionsContextValue>(
    () => ({
      pendingCreateKey,
      requestCreate,
      clearPendingCreate,
      registerDeleteHandler,
      runDeleteForKey,
    }),
    [pendingCreateKey, requestCreate, clearPendingCreate, registerDeleteHandler, runDeleteForKey]
  );

  return (
    <DashboardActionsContext.Provider value={value}>{children}</DashboardActionsContext.Provider>
  );
}

export function useDashboardActions() {
  const context = useContext(DashboardActionsContext);
  if (!context) {
    throw new Error("useDashboardActions must be used inside DashboardActionsProvider.");
  }
  return context;
}
