type RuntimeLogContext = {
  source?: string;
  action?: string;
  details?: unknown;
};

function isRuntimeLoggingEnabled(): boolean {
  return import.meta.env.DEV === true;
}

function toLogPrefix(level: "warn" | "error", context: RuntimeLogContext = {}): string {
  const source = String(context.source || "runtime").trim() || "runtime";
  const action = String(context.action || "").trim();
  const base = `[sbe:${source}]`;
  return action ? `${base} ${action}` : base;
}

export const logger = {
  warn(message: string, context: RuntimeLogContext = {}) {
    if (!isRuntimeLoggingEnabled()) return;
    const prefix = toLogPrefix("warn", context);
    if (context.details !== undefined) {
      console.warn(prefix, message, context.details);
      return;
    }
    console.warn(prefix, message);
  },

  error(message: string, context: RuntimeLogContext = {}) {
    if (!isRuntimeLoggingEnabled()) return;
    const prefix = toLogPrefix("error", context);
    if (context.details !== undefined) {
      console.error(prefix, message, context.details);
      return;
    }
    console.error(prefix, message);
  },
};

