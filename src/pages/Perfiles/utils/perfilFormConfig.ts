import * as Yup from "yup";
import type { Perfil, PerfilFormValues, PerfilPermiso } from "../../../types/perfil";
import type { Permiso } from "../../../types/permiso";

export const perfilInitialValues: PerfilFormValues = {
  nombre: "",
  descripcion: "",
};

export const perfilToFormValues = (perfil: Perfil): PerfilFormValues => ({
  nombre: perfil.nombre,
  descripcion: perfil.descripcion ?? "",
});

export const perfilValidationSchema = Yup.object({
  nombre: Yup.string().trim().required("El nombre es requerido").max(100, "Máximo 100 caracteres"),
  descripcion: Yup.string().max(255, "Máximo 255 caracteres"),
});

export type PermisoFlag = "is_read" | "is_create" | "is_update" | "is_delete";

/** Las cuatro acciones que se pueden dar sobre un módulo, en el orden de las columnas. */
export const PERMISO_FLAGS: { key: PermisoFlag; label: string }[] = [
  { key: "is_read", label: "Ver" },
  { key: "is_create", label: "Crear" },
  { key: "is_update", label: "Editar" },
  { key: "is_delete", label: "Eliminar" },
];

export const hasFlag = (list: PerfilPermiso[], permisoId: number, flag: PermisoFlag): boolean =>
  list.find((p) => p.permiso_id === permisoId)?.[flag] ?? false;

/**
 * Marca o desmarca una acción de un módulo. Devuelve una lista nueva:
 * si un módulo se queda sin ninguna acción, se quita de la lista (el backend no guarda filas vacías).
 */
export function setPermisoFlag(
  list: PerfilPermiso[],
  permiso: Permiso,
  flag: PermisoFlag,
  checked: boolean
): PerfilPermiso[] {
  const existing = list.find((p) => p.permiso_id === permiso.id);
  const updated: PerfilPermiso = {
    permiso_id: permiso.id,
    permiso_nombre: permiso.nombre,
    is_read: false,
    is_create: false,
    is_update: false,
    is_delete: false,
    ...existing,
    [flag]: checked,
  };

  const rest = list.filter((p) => p.permiso_id !== permiso.id);
  const hasAny = PERMISO_FLAGS.some(({ key }) => updated[key]);

  return (hasAny ? [...rest, updated] : rest).sort((a, b) => a.permiso_id - b.permiso_id);
}
