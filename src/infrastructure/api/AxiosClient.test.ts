import { describe, it, expect } from "vitest";
import type { InternalAxiosRequestConfig } from "axios";
import { axiosClient } from "./AxiosClient";

type RequestHandler = {
  fulfilled: (config: InternalAxiosRequestConfig) => Promise<InternalAxiosRequestConfig>;
};

// Ejecuta el interceptor de petición tal como lo haría Axios.
const runInterceptor = async () => {
  const handlers = (axiosClient.interceptors.request as unknown as { handlers: RequestHandler[] }).handlers;
  const config = { headers: {} } as unknown as InternalAxiosRequestConfig;
  return handlers[0].fulfilled(config);
};

describe("axiosClient", () => {
  it("apunta por defecto a la API local de Rust", () => {
    expect(axiosClient.defaults.baseURL).toBe("http://127.0.0.1:4000/api");
  });

  it("envía JSON", () => {
    expect(axiosClient.defaults.headers["Content-Type"]).toBe("application/json");
  });

  it("agrega el token guardado como Bearer", async () => {
    localStorage.setItem("access_token", "token-123");
    const config = await runInterceptor();
    expect(config.headers.Authorization).toBe("Bearer token-123");
  });

  it("no agrega Authorization si no hay token", async () => {
    const config = await runInterceptor();
    expect(config.headers.Authorization).toBeUndefined();
  });
});
