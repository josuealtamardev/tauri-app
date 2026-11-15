import PageState from "../../../components/common/PageState";
import type { PerfilPermiso } from "../../../types/perfil";
import type { Permiso } from "../../../types/permiso";
import { hasFlag, PERMISO_FLAGS, setPermisoFlag } from "../utils/perfilFormConfig";

interface PermisosMatrixProps {
  /** Todos los permisos (módulos) disponibles. */
  catalogo: Permiso[];
  value: PerfilPermiso[];
  onChange: (next: PerfilPermiso[]) => void;
  loading?: boolean;
  error?: string | null;
  onRetry?: () => void;
}

/** Tabla de módulos × acciones (Ver, Crear, Editar, Eliminar) con una casilla por celda. */
export default function PermisosMatrix({ catalogo, value, onChange, loading, error, onRetry }: PermisosMatrixProps) {
  return (
    <PageState loading={loading} error={error} onRetry={onRetry} loadingText="Cargando permisos...">
      <div className="overflow-x-auto rounded-lg border border-gray-200 dark:border-white/[0.05]">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 text-gray-500 dark:bg-white/[0.03] dark:text-gray-400">
            <tr>
              <th scope="col" className="px-4 py-3 text-left font-medium">Módulo</th>
              {PERMISO_FLAGS.map(({ key, label }) => (
                <th key={key} scope="col" className="px-4 py-3 text-center font-medium">
                  {label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100 dark:divide-white/[0.05]">
            {catalogo.map((permiso) => (
              <tr key={permiso.id}>
                <th scope="row" className="px-4 py-3 text-left font-medium text-gray-800 dark:text-white/90">
                  {permiso.nombre}
                  {permiso.descripcion && (
                    <span className="block text-xs font-normal text-gray-500 dark:text-gray-400">
                      {permiso.descripcion}
                    </span>
                  )}
                </th>
                {PERMISO_FLAGS.map(({ key, label }) => (
                  <td key={key} className="px-4 py-3 text-center">
                    <input
                      type="checkbox"
                      aria-label={`${permiso.nombre}: ${label}`}
                      checked={hasFlag(value, permiso.id, key)}
                      onChange={(e) => onChange(setPermisoFlag(value, permiso, key, e.target.checked))}
                      className="size-4 cursor-pointer rounded border-gray-300 accent-brand-500"
                    />
                  </td>
                ))}
              </tr>
            ))}
            {catalogo.length === 0 && (
              <tr>
                <td colSpan={PERMISO_FLAGS.length + 1} className="px-4 py-6 text-center text-gray-500">
                  No hay permisos registrados.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </PageState>
  );
}
