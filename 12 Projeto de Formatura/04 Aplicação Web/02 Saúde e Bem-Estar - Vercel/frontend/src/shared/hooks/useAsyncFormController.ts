import { useCallback, useEffect, useRef, useState } from "react";
import type { Dispatch, FormEvent, SetStateAction } from "react";

type SubmitResult<TResult> =
  | { ok: true; result: TResult }
  | { ok: false; error: string };

type UseAsyncFormControllerOptions<TValues extends object, TResult> = {
  initialValues: TValues;
  validate?: (payload: TValues) => string | null | undefined;
  onSubmit: (payload: TValues) => Promise<TResult> | TResult;
  onSuccess?: (result: TResult, payload: TValues) => string | void;
  onError?: (error: unknown, payload: TValues) => string | void;
  resetOnSuccess?: boolean;
};

type UseAsyncFormControllerResult<TValues extends object, TResult> = {
  values: TValues;
  setValues: Dispatch<SetStateAction<TValues>>;
  setFieldValue: <TField extends keyof TValues>(field: TField, value: TValues[TField]) => void;
  error: string;
  setError: Dispatch<SetStateAction<string>>;
  success: string;
  setSuccess: Dispatch<SetStateAction<string>>;
  clearFeedback: () => void;
  busy: boolean;
  submit: (
    event?: Pick<FormEvent, "preventDefault"> | null,
    overrides?: Partial<TValues>
  ) => Promise<SubmitResult<TResult>>;
  resetValues: () => void;
};

function toErrorMessage(error: unknown, fallback: string): string {
  if (typeof error === "string" && error.trim()) return error.trim();
  if (error instanceof Error && error.message.trim()) return error.message.trim();
  return fallback;
}

export function useAsyncFormController<
  TValues extends object,
  TResult = unknown,
>({
  initialValues,
  validate,
  onSubmit,
  onSuccess,
  onError,
  resetOnSuccess = false,
}: UseAsyncFormControllerOptions<TValues, TResult>): UseAsyncFormControllerResult<TValues, TResult> {
  const [valuesState, setValuesState] = useState<TValues>(() => ({ ...initialValues }));
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [busy, setBusy] = useState(false);
  const valuesRef = useRef(valuesState);
  const initialValuesRef = useRef(initialValues);
  const handlersRef = useRef({
    validate,
    onSubmit,
    onSuccess,
    onError,
  });

  useEffect(() => {
    valuesRef.current = valuesState;
  }, [valuesState]);

  useEffect(() => {
    initialValuesRef.current = initialValues;
  }, [initialValues]);

  useEffect(() => {
    handlersRef.current = {
      validate,
      onSubmit,
      onSuccess,
      onError,
    };
  }, [onError, onSubmit, onSuccess, validate]);

  const setValues: Dispatch<SetStateAction<TValues>> = useCallback((nextState) => {
    setValuesState((current) => {
      const resolvedNext =
        typeof nextState === "function"
          ? (nextState as (previous: TValues) => TValues)(current)
          : nextState;

      valuesRef.current = resolvedNext;
      return resolvedNext;
    });
  }, []);

  const setFieldValue = useCallback(
    <TField extends keyof TValues>(field: TField, value: TValues[TField]) => {
      setValues((current) => ({
        ...current,
        [field]: value,
      }));
    },
    [setValues]
  );

  const clearFeedback = useCallback(() => {
    setError("");
    setSuccess("");
  }, []);

  const resetValues = useCallback(() => {
    setValues({ ...initialValuesRef.current });
  }, [setValues]);

  const submit = useCallback(
    async (
      event?: Pick<FormEvent, "preventDefault"> | null,
      overrides: Partial<TValues> = {}
    ): Promise<SubmitResult<TResult>> => {
      event?.preventDefault?.();
      clearFeedback();

      const payload = {
        ...valuesRef.current,
        ...overrides,
      };
      const validationError = handlersRef.current.validate?.(payload) || "";

      if (validationError) {
        setError(validationError);
        return {
          ok: false,
          error: validationError,
        };
      }

      try {
        setBusy(true);
        const result = await handlersRef.current.onSubmit(payload);
        const successMessage = handlersRef.current.onSuccess?.(result, payload) || "";

        if (successMessage) {
          setSuccess(successMessage);
        }

        if (resetOnSuccess) {
          resetValues();
        }

        return {
          ok: true,
          result,
        };
      } catch (submitError) {
        const mappedError = handlersRef.current.onError?.(submitError, payload);
        const nextError = toErrorMessage(
          mappedError ?? submitError,
          "Nao foi possivel concluir a operacao."
        );

        setError(nextError);
        return {
          ok: false,
          error: nextError,
        };
      } finally {
        setBusy(false);
      }
    },
    [clearFeedback, resetOnSuccess, resetValues]
  );

  return {
    values: valuesState,
    setValues,
    setFieldValue,
    error,
    setError,
    success,
    setSuccess,
    clearFeedback,
    busy,
    submit,
    resetValues,
  };
}
