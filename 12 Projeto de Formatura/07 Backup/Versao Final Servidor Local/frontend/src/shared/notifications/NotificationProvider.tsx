import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { AppAlert, AppSnackbar } from "@/shared/components";
import { useTheme } from "@/shared/ui/mui/styles";
import { getAppTokens } from "@/theme/runtime";

type NotificationType = "info" | "success" | "warning" | "error";

type NotificationItem = {
  id: string;
  message: string;
  type: NotificationType;
  duration: number;
};

type NotificationPayload =
  | string
  | {
      message?: string;
      type?: NotificationType;
      duration?: number;
    };

type NotificationContextValue = {
  notify: (payload: NotificationPayload, type?: NotificationType) => void;
};

const NotificationContext = createContext<NotificationContextValue | null>(null);

function normalizePayload(payload: NotificationPayload, fallbackType: NotificationType): Omit<NotificationItem, "id"> {
  if (typeof payload === "object" && payload !== null) {
    return {
      message: payload.message || "",
      type: payload.type || fallbackType,
      duration: Number(payload.duration) || 2800,
    };
  }

  return {
    message: payload || "",
    type: fallbackType,
    duration: 2800,
  };
}

export function NotificationProvider({ children }: { children: ReactNode }) {
  const theme = useTheme();
  const feedback = getAppTokens(theme).states.feedback;
  const [queue, setQueue] = useState<NotificationItem[]>([]);
  const [active, setActive] = useState<NotificationItem | null>(null);
  const [open, setOpen] = useState(false);

  const notify = useCallback((payload: NotificationPayload, type: NotificationType = "info") => {
    const next = normalizePayload(payload, type);
    if (!next.message) return;

    setQueue((current) => [...current, { id: `${Date.now()}_${Math.random()}`, ...next }]);
  }, []);

  const closeNotification = useCallback((_: unknown, reason?: string) => {
    if (reason === "clickaway") return;
    setOpen(false);
  }, []);

  const handleExited = useCallback(() => {
    setActive(null);
  }, []);

  useEffect(() => {
    if (active || !queue.length) return;
    setActive(queue[0] || null);
    setQueue((current) => current.slice(1));
    setOpen(true);
  }, [active, queue]);

  const activeFeedbackState =
    active?.type === "error"
      ? feedback.error
      : active?.type === "success"
        ? feedback.success
        : undefined;

  const value = useMemo<NotificationContextValue>(() => ({ notify }), [notify]);

  return (
    <NotificationContext.Provider value={value}>
      {children}
      <AppSnackbar
        open={open}
        autoHideDuration={active?.duration || 2800}
        onClose={closeNotification}
        TransitionProps={{ onExited: handleExited }}
      >
        <AppAlert
          className="app-notification-alert"
          onClose={closeNotification}
          severity={active?.type || "info"}
          variant="standard"
          data-feedback-state={activeFeedbackState}
        >
          {active?.message || ""}
        </AppAlert>
      </AppSnackbar>
    </NotificationContext.Provider>
  );
}

export function useNotify() {
  const context = useContext(NotificationContext);
  if (!context) {
    throw new Error("useNotify must be used within NotificationProvider.");
  }

  return context;
}
