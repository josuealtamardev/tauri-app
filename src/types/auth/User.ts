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
  permisos?: PerfilPermiso[];
}

export interface User {
  id: number;
  usuario: string;
  name: string;
  apellido_paterno: string;
  apellido_materno?: string | null;
  email: string;
  is_activo: boolean;
  foto?: string | null;
  firma?: string | null;
  perfiles: Perfil[];
}
