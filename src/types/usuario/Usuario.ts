import type { Perfil } from "../perfil";

export interface Usuario {
  id: number;
  usuario: string;
  name: string;
  apellido_paterno: string;
  apellido_materno?: string | null;
  email: string;
  is_activo: boolean;
  foto?: string | null;
  firma?: string | null;
  created_at?: string | null;
  updated_at?: string | null;
  perfiles: Perfil[];
}

/** Cuerpo de `POST /usuarios`. */
export interface UsuarioCreateDto {
  usuario: string;
  name: string;
  apellido_paterno: string;
  apellido_materno?: string;
  email: string;
  password: string;
  is_activo: boolean;
  /** Solo un administrador puede asignar perfiles. */
  perfil_ids?: number[];
}

/** Cuerpo de `PUT /usuarios/{id}`: solo se envían los campos que cambian. */
export type UsuarioUpdateDto = Partial<Omit<UsuarioCreateDto, "password">> & { password?: string };

export interface UsuarioFormValues {
  usuario: string;
  name: string;
  apellido_paterno: string;
  apellido_materno: string;
  email: string;
  password: string;
  is_activo: boolean;
  perfil_ids: number[];
}
