/** Un permiso representa un módulo del sistema (p. ej. `usuarios`, `perfiles`). */
export interface Permiso {
  id: number;
  nombre: string;
  descripcion?: string | null;
  created_at?: string | null;
  updated_at?: string | null;
}

export interface PermisoFormValues {
  nombre: string;
  descripcion: string;
}
