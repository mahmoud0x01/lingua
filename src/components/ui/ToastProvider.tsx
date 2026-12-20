import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  type ReactNode,
} from "react";
import {
  Toaster,
  usePromiseToast,
  type PromiseToaster,
  type ToastLines,
  type ToastOptions,
} from "@/components/kokonutui/promise-toast";

type SimpleToastOptions<T> = {
  loading: string;
  waiting?: string;
  success: ToastLines | ((value: T) => ToastLines);
  error?: ToastLines | ((error: unknown) => ToastLines);
  undo?: ToastOptions<T>["undo"];
};

interface ToastApi {
  toaster: PromiseToaster;
  /** Run an async or sync action with a Kokonut UI promise toast. */
  promise: <T>(task: () => Promise<T> | T, options: SimpleToastOptions<T>) => number;
  /** Fire-and-forget confirmation toast. */
  notify: (title: string, body?: string) => number;
}

const ToastContext = createContext<ToastApi | null>(null);

export function ToastProvider({ children }: { children: ReactNode }) {
  const toaster = usePromiseToast();
  const { show } = toaster;

  const promise = useCallback(
    <T,>(task: () => Promise<T> | T, options: SimpleToastOptions<T>) =>
      show(() => Promise.resolve().then(task), {
        loading: options.loading,
        waiting: options.waiting,
        success: options.success,
        error: options.error ?? "Something went wrong — please try again",
        undo: options.undo,
      }),
    [show],
  );

  const notify = useCallback(
    (title: string, body?: string) =>
      show(() => Promise.resolve(), {
        loading: title,
        success: body ? [title, body] : title,
        error: title,
      }),
    [show],
  );

  const value = useMemo<ToastApi>(
    () => ({ toaster, promise, notify }),
    [toaster, promise, notify],
  );

  return (
    <ToastContext.Provider value={value}>
      {children}
      <Toaster
        toaster={toaster}
        className="pointer-events-none fixed right-4 bottom-4 z-[140] h-0 w-[min(380px,calc(100vw-2rem))] [&_ol>*]:pointer-events-auto"
      />
    </ToastContext.Provider>
  );
}

// eslint-disable-next-line react/only-export-components
export function useToast(): ToastApi {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error("useToast must be used inside <ToastProvider>");
  return ctx;
}
