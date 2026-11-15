import { describe, it, expect } from "vitest";
import { AxiosError } from "axios";
import type { AxiosResponse, InternalAxiosRequestConfig } from "axios";
import { getErrorMessage } from "./getErrorMessage";

const axiosError = (data: unknown, status = 400) =>
  new AxiosError("fallo", "ERR_BAD_REQUEST", undefined, undefined, {
    data,
    status,
    statusText: "",
    headers: {},
    config: {} as InternalAxiosRequestConfig,
  } as AxiosResponse);

describe("getErrorMessage", () => {
  it("usa el campo `error` que devuelve la API", () => {
    expect(getErrorMessage(axiosError({ error: "Credenciales incorrectas" }, 401))).toBe(
      "Credenciales incorrectas"
    );
  });

  it("usa el mensaje de respaldo si la API no trae `error`", () => {
    expect(getErrorMessage(axiosError({}), "Respaldo")).toBe("Respaldo");
    expect(getErrorMessage(axiosError({ error: 123 }), "Respaldo")).toBe("Respaldo");
  });

  it("avisa cuando no hay conexión con el servidor", () => {
    expect(getErrorMessage(new AxiosError("Network Error", "ERR_NETWORK"))).toBe(
      "No se pudo conectar con el servidor"
    );
  });

  it("devuelve el mensaje de un Error normal", () => {
    expect(getErrorMessage(new Error("boom"))).toBe("boom");
  });

  it("usa el respaldo para valores desconocidos", () => {
    expect(getErrorMessage("texto")).toBe("Error en el servidor");
    expect(getErrorMessage(undefined, "Nada")).toBe("Nada");
  });
});
