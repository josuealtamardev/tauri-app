/**
 * Estilos compartidos de la columna "Acciones" de las tablas, para que Editar, Eliminar, etc.
 * se vean igual en todos los módulos. Se usan a través de <RowAction />.
 */
const base =
  "inline-flex cursor-pointer items-center gap-1.5 rounded-lg border-none bg-transparent px-2 py-1.5 text-control font-medium transition-colors focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-brand-500/30";

const tones = {
  primary: "text-brand-600 hover:bg-primary-soft dark:text-brand-400",
  info: "text-blue-600 hover:bg-blue-50 dark:text-blue-400 dark:hover:bg-blue-500/10",
  danger: "text-error-600 hover:bg-error-50 dark:text-error-400 dark:hover:bg-error-500/10",
  success: "text-success-600 hover:bg-success-50 dark:text-success-400 dark:hover:bg-success-500/10",
} as const;

export type ActionTone = keyof typeof tones;

export const actionClass = (tone: ActionTone): string => `${base} ${tones[tone]}`;

/** Contenedor de la columna de acciones (compensa el padding de los botones). */
export const actionsWrapper = "-ml-2 flex flex-nowrap items-center gap-0.5";

/** Insignia con el ID (#1, #2…). */
export const idBadge =
  "rounded-md bg-gray-100 px-2 py-1 text-theme-xs font-medium text-gray-600 dark:bg-white/5 dark:text-gray-300";
