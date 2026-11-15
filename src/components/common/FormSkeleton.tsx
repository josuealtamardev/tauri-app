interface FormSkeletonProps {
  /** Cantidad de campos "esqueleto" (por defecto 3). */
  fields?: number;
}

/** Marcador de posición mientras se carga el registro a editar (evita mostrar el formulario vacío). */
export default function FormSkeleton({ fields = 3 }: FormSkeletonProps) {
  return (
    <div className="space-y-5" aria-busy="true" aria-label="Cargando formulario">
      {Array.from({ length: fields }).map((_, i) => (
        <div key={i} className="space-y-2">
          <div className="h-3.5 w-24 animate-pulse rounded bg-gray-100 dark:bg-white/5" />
          <div className="h-control w-full animate-pulse rounded-lg bg-gray-100 dark:bg-white/5" />
        </div>
      ))}
    </div>
  );
}
