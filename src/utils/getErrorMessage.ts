import { AxiosError } from "axios";

/**
 * Obtiene un mensaje legible de un error cualquiera.
 * La API devuelve los errores como `{ "error": "mensaje" }`.
 */
export function getErrorMessage(err: unknown, fallback = "Error en el servidor"): string {
  if (err instanceof AxiosError) {
    if (!err.response) {
      return "No se pudo conectar con el servidor";
    }
    const apiMessage = (err.response.data as { error?: unknown } | undefined)?.error;
    return typeof apiMessage === "string" && apiMessage ? apiMessage : fallback;
  }
  if (err instanceof Error && err.message) {
    return err.message;
  }
  return fallback;
}
