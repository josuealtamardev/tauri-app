import BrandMark from "../common/BrandMark";

interface LoadingProps {
  message?: string; // mensaje opcional
}

/** Pantalla de carga a pantalla completa con la marca; se muestra al verificar la sesión. */
export default function Loading({ message = "Cargando..." }: LoadingProps) {
  return (
    <div
      role="status"
      aria-live="polite"
      className="flex h-screen w-full flex-col items-center justify-center gap-6 bg-white p-4 dark:bg-gray-900"
    >
      <BrandMark className="size-16 animate-pulse text-3xl" />
      <div className="text-center">
        <p className="text-xl font-semibold tracking-tight text-gray-800 dark:text-white/90">
          Laboratorio Piedad
        </p>
        <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">{message}</p>
      </div>
      <span
        aria-hidden="true"
        className="size-8 animate-spin rounded-full border-4 border-gray-200 border-t-brand-500 dark:border-gray-700"
      />
    </div>
  );
}
