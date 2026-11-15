import { axiosClient } from "../infrastructure/api/AxiosClient";
import type { LoginDto, LoginResponse } from "../types/auth";

// POST /api/auth/login — `email` acepta el correo o el nombre de usuario.
export async function loginRequest(data: LoginDto): Promise<LoginResponse> {
  const { data: response } = await axiosClient.post<LoginResponse>("/auth/login", data);
  return response;
}

// POST /api/auth/renew — el interceptor de Axios envía el token guardado como Bearer.
export async function renewTokenRequest(): Promise<LoginResponse> {
  try {
    const { data } = await axiosClient.post<LoginResponse>("/auth/renew");
    return data;
  } catch (error) {
    localStorage.removeItem("access_token");
    throw error;
  }
}
