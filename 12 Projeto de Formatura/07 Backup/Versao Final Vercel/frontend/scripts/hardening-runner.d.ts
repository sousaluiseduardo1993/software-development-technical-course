export function resolveMaxAttempts(rawValue?: unknown): number;

export function createFreshState(
  phases: Array<{ id: number; name: string }>,
  options?: {
    runId?: string;
    maxAttempts?: number;
    previousRunId?: string;
  }
): {
  schemaVersion: string;
  runId: string;
  previousRunId: string;
  status: string;
  maxAttempts: number;
  phases: Array<{
    id: number;
    name: string;
    status: string;
    attempts: number;
    startedAt: string;
    completedAt: string;
    lastError: string;
    attemptLogs: Array<{
      attempt: number;
      startedAt: string;
      completedAt: string;
      status: string;
      error: string;
      commands: Array<{
        command: string;
        cwd: string;
        code: number;
        durationMs: number;
        startedAt: string;
        endedAt: string;
      }>;
    }>;
  }>;
};

export function executePhaseCycle(options: {
  maxAttempts?: number;
  execute: () => void;
  validate: () => void;
  correct?: () => void;
  onAttemptStart?: (attempt: number) => void;
  onAttemptFailure?: (attempt: number, error: unknown) => void;
  onCorrectionApplied?: (attempt: number) => void;
}): { attempts: number };
