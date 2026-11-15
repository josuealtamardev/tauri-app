import Swal from "sweetalert2";
import { AxiosError } from "axios";
import type { IconDefinition } from "@fortawesome/fontawesome-svg-core";
import {
  faBan,
  faCircleExclamation,
  faCircleXmark,
  faLock,
  faMagnifyingGlass,
  faPlugCircleXmark,
  faServer,
  faTrash,
} from "@fortawesome/free-solid-svg-icons";
import { escapeHtml, toneIconHtml, toneSwalType } from "./swalTheme";
import type { Tone } from "./swalTheme";
import { getErrorMessage } from "./apiError";

/* -------------------------------------------------------------------------- */
/* Base: opciones comunes de todos los diálogos                               */
/* -------------------------------------------------------------------------- */

interface DialogOptions {
  tone: Tone;
  title: string;
  /** Texto plano (se escapa). */
  text?: string;
  /** HTML ya seguro (p. ej. una lista armada con `escapeHtml`). Tiene prioridad sobre `text`. */
  html?: string;
  /** Icono propio en lugar del que corresponde al tono. */
  icon?: IconDefinition;
  confirmText?: string;
  cancelText?: string;
  /** Muestra el botón Cancelar. */
  showCancel?: boolean;
  /** Foco inicial en Cancelar (acciones destructivas). */
  focusCancel?: boolean;
}

const buttonTone = (tone: Tone): string => {
  if (tone === "danger" || tone === "error") return "danger";
  if (tone === "warning") return "warning";
  return "primary";
};

const openDialog = ({
  tone,
  title,
  text,
  html,
  icon,
  confirmText = "Entendido",
  cancelText = "Cancelar",
  showCancel = false,
  focusCancel = false,
}: DialogOptions) =>
  Swal.fire({
    icon: toneSwalType(tone),
    iconHtml: toneIconHtml(tone, icon),
    title,
    ...(html !== undefined ? { html } : { html: text ? escapeHtml(text) : undefined }),
    showCancelButton: showCancel,
    confirmButtonText: confirmText,
    cancelButtonText: cancelText,
    reverseButtons: true,
    focusCancel,
    buttonsStyling: false,
    showCloseButton: false,
    // Entrada y salida propias (deslizan desde abajo; el error además "tiembla" un poco).
    showClass: { popup: `app-swal-in app-swal-in--${tone === "error" ? "error" : "base"}` },
    hideClass: { popup: "app-swal-out" },
    customClass: {
      container: "app-swal-container",
      popup: `app-swal app-swal--${tone}`,
      icon: `app-swal-icon app-swal-icon--${tone}`,
      title: "app-swal-title",
      htmlContainer: "app-swal-text",
      actions: "app-swal-actions",
      confirmButton: `app-swal-btn app-swal-btn--${buttonTone(tone)}`,
      cancelButton: "app-swal-btn app-swal-btn--outline",
    },
  });

/* -------------------------------------------------------------------------- */
/* Mensajes simples                                                           */
/* -------------------------------------------------------------------------- */

export const showSuccess = (title: string, text?: string) => openDialog({ tone: "success", title, text });
export const showError = (title: string, text?: string) => openDialog({ tone: "error", title, text });
export const showWarning = (title: string, text?: string) => openDialog({ tone: "warning", title, text });
export const showInfo = (title: string, text?: string) => openDialog({ tone: "info", title, text });

/** Compatibilidad con el nombre anterior. */
export const showAlert = (title: string, text: string, type: "success" | "error" | "warning" = "success") =>
  openDialog({ tone: type, title, text });

/* -------------------------------------------------------------------------- */
/* Confirmaciones                                                             */
/* -------------------------------------------------------------------------- */

interface ConfirmOptions {
  title: string;
  text?: string;
  confirmText?: string;
  cancelText?: string;
  /** "danger" = acción destructiva (botón rojo), "warning" = precaución, "primary" = normal. */
  tone?: "danger" | "warning" | "primary";
  icon?: IconDefinition;
}

/** Pide confirmación. Devuelve `true` si el usuario acepta. */
export const confirmAction = async ({
  title,
  text,
  confirmText = "Confirmar",
  cancelText = "Cancelar",
  tone = "primary",
  icon,
}: ConfirmOptions): Promise<boolean> => {
  const result = await openDialog({
    tone,
    title,
    text,
    icon,
    confirmText,
    cancelText,
    showCancel: true,
    focusCancel: tone !== "primary",
  });
  return result.isConfirmed;
};

/** Confirmación para eliminar. Devuelve `true` si el usuario acepta. */
export const confirmDelete = (title: string, text?: string): Promise<boolean> =>
  confirmAction({ title, text, tone: "danger", icon: faTrash, confirmText: "Sí, eliminar" });

/** Confirmación para suspender el acceso de alguien. */
export const confirmSuspend = (title: string, text?: string): Promise<boolean> =>
  confirmAction({ title, text, tone: "danger", icon: faBan, confirmText: "Sí, suspender" });

/* -------------------------------------------------------------------------- */
/* Errores de la API                                                          */
/* -------------------------------------------------------------------------- */

interface ErrorPreset {
  tone: Tone;
  icon: IconDefinition;
  title: string;
  /** Texto fijo; si falta se muestra el mensaje del servidor. */
  text?: string;
}

const presetFor = (status: number | undefined, offline: boolean): ErrorPreset => {
  if (offline) {
    return {
      tone: "warning",
      icon: faPlugCircleXmark,
      title: "Sin conexión con el servidor",
      text: "No pudimos comunicarnos con el servidor. Revisa tu conexión e inténtalo de nuevo.",
    };
  }
  switch (status) {
    case 400:
    case 422:
      return { tone: "warning", icon: faCircleExclamation, title: "Revisa los datos" };
    case 401:
      return { tone: "error", icon: faLock, title: "Sesión no válida" };
    case 403:
      return {
        tone: "error",
        icon: faBan,
        title: "No tienes permiso",
        text: "Tu cuenta no puede realizar esta acción. Si crees que es un error, contacta al administrador.",
      };
    case 404:
      return { tone: "info", icon: faMagnifyingGlass, title: "No encontrado" };
    case 409:
      return { tone: "warning", icon: faCircleExclamation, title: "No se pudo completar la acción" };
    default:
      if (status !== undefined && status >= 500) {
        return {
          tone: "error",
          icon: faServer,
          title: "Error del servidor",
          text: "Ocurrió un problema de nuestro lado. Inténtalo de nuevo en unos minutos.",
        };
      }
      return { tone: "error", icon: faCircleXmark, title: "Algo salió mal" };
  }
};

/** Mensajes del servidor como lista (la API puede devolver un texto o una lista de errores). */
const serverMessages = (err: unknown): string[] => {
  if (err instanceof AxiosError) {
    const raw = err.response?.data?.message;
    if (Array.isArray(raw)) return raw.map(String);
    if (raw) return [String(raw)];
  }
  return [];
};

/**
 * Muestra un error de la API con un diálogo acorde: el título, el icono y el tono dependen del
 * tipo de error (sin conexión, sin permiso, conflicto, datos inválidos, error del servidor…).
 * Un error de validación con varios mensajes se muestra como lista.
 */
interface ApiErrorOptions {
  /** Título fijo para cualquier error. */
  title?: string;
  /** Título según el código HTTP (p. ej. `{ 401: "No se pudo iniciar sesión" }`). */
  titles?: Partial<Record<number, string>>;
  /** Pista breve bajo el mensaje, según el código HTTP. */
  hints?: Partial<Record<number, string>>;
  /** Texto del botón (por defecto "Entendido"). */
  confirmText?: string;
}

export const showApiError = (err: unknown, fallback = "Ocurrió un error inesperado", opts: ApiErrorOptions = {}) => {
  const isAxios = err instanceof AxiosError;
  const status = isAxios ? err.response?.status : undefined;
  const offline = isAxios && !err.response;
  const preset = presetFor(status, offline);

  const messages = serverMessages(err);
  const title = opts.title ?? (status !== undefined ? opts.titles?.[status] : undefined) ?? preset.title;
  const hint = status !== undefined ? opts.hints?.[status] : undefined;

  let html: string;
  if (preset.text && (offline || status === 403 || (status !== undefined && status >= 500))) {
    // Estos errores no dependen de lo que escriba el usuario: texto fijo y claro.
    html = escapeHtml(preset.text);
  } else if (messages.length > 1) {
    html = `<ul class="app-swal-list">${messages.map((m) => `<li>${escapeHtml(m)}</li>`).join("")}</ul>`;
  } else {
    html = escapeHtml(messages[0] ?? getErrorMessage(err, fallback));
  }

  if (hint) html += `<p class="app-swal-hint">${escapeHtml(hint)}</p>`;

  return openDialog({
    tone: preset.tone,
    icon: preset.icon,
    title,
    html,
    confirmText: opts.confirmText,
  });
};
