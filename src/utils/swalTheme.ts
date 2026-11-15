import { icon } from "@fortawesome/fontawesome-svg-core";
import type { IconDefinition } from "@fortawesome/fontawesome-svg-core";
import {
  faCircleCheck,
  faCircleInfo,
  faCircleQuestion,
  faCircleXmark,
  faTrash,
  faTriangleExclamation,
} from "@fortawesome/free-solid-svg-icons";
import type { SweetAlertIcon } from "sweetalert2";

/**
 * Tonos de las alertas. El aspecto (colores, bordes, botones) vive en `styles/swal.css`;
 * aquí solo se decide qué icono y qué clases lleva cada tono.
 *  - success / error / warning / info: estados informativos
 *  - danger:  acción destructiva (botón rojo)
 *  - primary: confirmación normal (botón del color de la marca)
 */
export type Tone = "success" | "error" | "warning" | "info" | "danger" | "primary";

const TONE_ICON: Record<Tone, IconDefinition> = {
  success: faCircleCheck,
  error: faCircleXmark,
  warning: faTriangleExclamation,
  info: faCircleInfo,
  danger: faTrash,
  primary: faCircleQuestion,
};

/** Tipo de icono de SweetAlert2 equivalente (solo semántico: el dibujo lo hace `iconHtml`). */
const TONE_SWAL_TYPE: Record<Tone, SweetAlertIcon> = {
  success: "success",
  error: "error",
  warning: "warning",
  info: "info",
  danger: "warning",
  primary: "question",
};

/** SVG (texto) de un icono de FontAwesome, listo para `iconHtml`. */
export const iconSvg = (def: IconDefinition): string => icon(def).html[0] ?? "";

export const toneIconHtml = (tone: Tone, custom?: IconDefinition): string =>
  iconSvg(custom ?? TONE_ICON[tone]);

export const toneSwalType = (tone: Tone): SweetAlertIcon => TONE_SWAL_TYPE[tone];

/** Escapa texto que viene del servidor antes de mostrarlo como HTML. */
export const escapeHtml = (value: string): string =>
  value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
