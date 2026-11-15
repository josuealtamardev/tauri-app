import { Link } from "react-router-dom";

interface TableActionsProps {
  /** Ruta de edición; si falta, no se muestra «Editar». */
  editTo?: string;
  /** Acción de eliminar; si falta, no se muestra «Eliminar». */
  onDelete?: () => void;
  /** Texto que identifica la fila para lectores de pantalla (p. ej. el nombre). */
  label: string;
}

/** Botones «Editar» y «Eliminar» de una fila; solo aparecen las acciones permitidas. */
export default function TableActions({ editTo, onDelete, label }: TableActionsProps) {
  if (!editTo && !onDelete) return <span className="text-gray-400">—</span>;

  return (
    <div className="flex items-center gap-3">
      {editTo && (
        <Link
          to={editTo}
          aria-label={`Editar ${label}`}
          className="text-sm font-medium text-brand-500 hover:text-brand-600 dark:text-brand-400"
        >
          Editar
        </Link>
      )}
      {onDelete && (
        <button
          type="button"
          onClick={onDelete}
          aria-label={`Eliminar ${label}`}
          className="text-sm font-medium text-error-600 hover:text-error-700 dark:text-error-400"
        >
          Eliminar
        </button>
      )}
    </div>
  );
}
