import { axiosClient } from "../infrastructure/api/AxiosClient";
import type { Usuario, UsuarioCreateDto, UsuarioUpdateDto } from "../types/usuario";

export const getUsuariosRequest = async (): Promise<Usuario[]> =>
  (await axiosClient.get<Usuario[]>("/usuarios")).data;

export const getUsuarioByIdRequest = async (id: number): Promise<Usuario> =>
  (await axiosClient.get<Usuario>(`/usuarios/${id}`)).data;

export const createUsuarioRequest = async (data: UsuarioCreateDto): Promise<Usuario> =>
  (await axiosClient.post<Usuario>("/usuarios", data)).data;

export const updateUsuarioRequest = async (id: number, data: UsuarioUpdateDto): Promise<Usuario> =>
  (await axiosClient.put<Usuario>(`/usuarios/${id}`, data)).data;

export const deleteUsuarioRequest = async (id: number): Promise<void> => {
  await axiosClient.delete(`/usuarios/${id}`);
};
