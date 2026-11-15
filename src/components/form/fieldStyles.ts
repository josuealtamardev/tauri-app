/**
 * Estilos compartidos por los controles de texto (Input, TextArea…), para que bordes, foco,
 * errores y estado deshabilitado se vean igual en todo el sistema.
 */
const base =
  "w-full rounded-lg border text-control text-foreground shadow-theme-xs transition-colors " +
  "placeholder:text-gray-400 dark:placeholder:text-white/30 " +
  "focus:outline-hidden focus:ring-3";

const states = {
  default:
    "border-gray-300 bg-surface hover:border-gray-400 focus:border-brand-400 focus:ring-brand-500/15 " +
    "dark:border-gray-700 dark:bg-gray-900 dark:hover:border-gray-600 dark:focus:border-brand-600",
  error:
    "border-error-500 bg-surface focus:border-error-500 focus:ring-error-500/15 " +
    "dark:border-error-500 dark:bg-gray-900",
  success:
    "border-success-500 bg-surface focus:border-success-500 focus:ring-success-500/15 " +
    "dark:border-success-500 dark:bg-gray-900",
  disabled:
    "cursor-not-allowed border-gray-200 bg-gray-100 text-gray-400 " +
    "dark:border-gray-800 dark:bg-gray-800/60 dark:text-gray-500",
} as const;

interface FieldStateOptions {
  error?: boolean;
  success?: boolean;
  disabled?: boolean;
}

export const getFieldClasses = ({ error, success, disabled }: FieldStateOptions): string => {
  const state = disabled ? "disabled" : error ? "error" : success ? "success" : "default";
  return `${base} ${states[state]}`;
};

/** Texto de ayuda/error bajo un campo. */
export const hintClasses = (tone: "error" | "success" | "muted"): string => {
  const colors = {
    error: "text-error-600 dark:text-error-400",
    success: "text-success-600 dark:text-success-400",
    muted: "text-muted-foreground",
  };
  return `mt-1.5 flex items-start gap-1.5 text-theme-xs ${colors[tone]}`;
};
