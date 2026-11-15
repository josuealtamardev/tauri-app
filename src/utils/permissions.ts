import type { User } from "../types/auth/User";

/** Módulos del sistema; coinciden con `permisos.nombre` en la base de datos. */
export const MODULOS = {
  usuarios: "usuarios",
  perfiles: "perfiles",
  permisos: "permisos",
} as const;

/** Permiso que da acceso total al sistema. */
export const ADMIN_PERMISO = "administrador";

export type Action = "read" | "create" | "update" | "delete";

const FLAG: Record<Action, "is_read" | "is_create" | "is_update" | "is_delete"> = {
  read: "is_read",
  create: "is_create",
  update: "is_update",
  delete: "is_delete",
};

export interface Access {
  isAdmin: boolean;
  /** ¿Puede el usuario realizar `action` en el módulo? El administrador puede todo. */
  can: (modulo: string, action?: Action) => boolean;
}

/**
 * Calcula lo que el usuario puede hacer sumando los permisos de todos sus perfiles.
 * Replica la regla del backend (`domain/auth/access.rs`); el backend sigue siendo quien decide:
 * esto solo sirve para mostrar u ocultar opciones.
 */
export function getAccess(user: User | null | undefined): Access {
  const grants = new Map<string, Record<Action, boolean>>();

  for (const perfil of user?.perfiles ?? []) {
    for (const permiso of perfil.permisos ?? []) {
      const nombre = permiso.permiso_nombre?.toLowerCase();
      if (!nombre) continue;

      const flags = grants.get(nombre) ?? { read: false, create: false, update: false, delete: false };
      for (const action of Object.keys(FLAG) as Action[]) {
        flags[action] = flags[action] || permiso[FLAG[action]];
      }
      grants.set(nombre, flags);
    }
  }

  const admin = grants.get(ADMIN_PERMISO);
  const isAdmin = Boolean(admin && Object.values(admin).some(Boolean));

  return {
    isAdmin,
    can: (modulo, action = "read") => isAdmin || Boolean(grants.get(modulo.toLowerCase())?.[action]),
  };
}
