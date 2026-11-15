/** Permisos CRUD que un perfil tiene sobre un módulo (tabla `perfil_permiso`). */
export interface PerfilPermiso {
  permiso_id: number;
  permiso_nombre?: string | null;
  is_read: boolean;
  is_create: boolean;
  is_update: boolean;
  is_delete: boolean;
}

export interface Perfil {
  id: number;
  nombre: string;
  descripcion?: string | null;
  created_at?: string | null;
  updated_at?: string | null;
  permisos?: PerfilPermiso[];
}

export interface PerfilFormValues {
  nombre: string;
  descripcion: string;
}
