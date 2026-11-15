import type { ReactNode } from "react";

interface PageStateProps {
  loading?: boolean;
  error?: string | null;
  onRetry?: () => void;
  loadingText?: string;
  children: ReactNode;
}

/** Muestra el indicador de carga o el error (con reintento); si no hay ninguno, el contenido. */
export default function PageState({
  loading = false,
  error = null,
  onRetry,
  loadingText = "Cargando...",
  children,
}: PageStateProps) {
  if (loading) {
    return (
      <div role="status" className="flex items-center justify-center gap-3 py-16 text-gray-500 dark:text-gray-400">
        <span
          aria-hidden="true"
          className="size-5 animate-spin rounded-full border-2 border-gray-300 border-t-brand-500"
        />
        {loadingText}
      </div>
    );
  }

  if (error) {
    return (
      <div
        role="alert"
        className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-error-200 bg-error-50 px-4 py-3 text-sm text-error-700 dark:border-error-500/30 dark:bg-error-500/10 dark:text-error-400"
      >
        <span>{error}</span>
        {onRetry && (
          <button
            type="button"
            onClick={onRetry}
            className="rounded-md border border-error-300 px-3 py-1 font-medium hover:bg-error-100 dark:border-error-500/40 dark:hover:bg-error-500/20"
          >
            Reintentar
          </button>
        )}
      </div>
    );
  }

  return <>{children}</>;
}
