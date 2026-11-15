import type { Perfil } from "../perfil";

export type { Perfil, PerfilPermiso } from "../perfil";

/** Usuario autenticado, tal como lo devuelve `POST /auth/login`. */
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
