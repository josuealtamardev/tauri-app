import { axiosClient } from "../infrastructure/api/AxiosClient";
import type { Permiso, PermisoFormValues } from "../types/permiso";

export const getPermisosRequest = async (): Promise<Permiso[]> =>
  (await axiosClient.get<Permiso[]>("/permisos")).data;

export const getPermisoByIdRequest = async (id: number): Promise<Permiso> =>
  (await axiosClient.get<Permiso>(`/permisos/${id}`)).data;

export const createPermisoRequest = async (data: PermisoFormValues): Promise<Permiso> =>
  (await axiosClient.post<Permiso>("/permisos", data)).data;

export const updatePermisoRequest = async (id: number, data: PermisoFormValues): Promise<Permiso> =>
  (await axiosClient.put<Permiso>(`/permisos/${id}`, data)).data;

export const deletePermisoRequest = async (id: number): Promise<void> => {
  await axiosClient.delete(`/permisos/${id}`);
};
