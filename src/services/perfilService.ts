import { axiosClient } from "../infrastructure/api/AxiosClient";
import type { Perfil, PerfilFormValues, PerfilPermiso } from "../types/perfil";

export const getPerfilesRequest = async (): Promise<Perfil[]> =>
  (await axiosClient.get<Perfil[]>("/perfiles")).data;

export const getPerfilByIdRequest = async (id: number): Promise<Perfil> =>
  (await axiosClient.get<Perfil>(`/perfiles/${id}`)).data;

/** `permisos` solo lo acepta el backend si quien crea es administrador. */
export const createPerfilRequest = async (
  data: PerfilFormValues & { permisos?: PerfilPermiso[] }
): Promise<Perfil> => (await axiosClient.post<Perfil>("/perfiles", data)).data;

/** Actualiza nombre y descripción; los permisos se cambian con `setPerfilPermisosRequest`. */
export const updatePerfilRequest = async (id: number, data: PerfilFormValues): Promise<Perfil> =>
  (await axiosClient.put<Perfil>(`/perfiles/${id}`, data)).data;

/** Reemplaza por completo los permisos del perfil (solo administradores). */
export const setPerfilPermisosRequest = async (id: number, permisos: PerfilPermiso[]): Promise<Perfil> =>
  (await axiosClient.put<Perfil>(`/perfiles/${id}/permisos`, permisos)).data;

export const deletePerfilRequest = async (id: number): Promise<void> => {
  await axiosClient.delete(`/perfiles/${id}`);
};
