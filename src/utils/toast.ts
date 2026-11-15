import Swal from "sweetalert2";
import { escapeHtml, toneIconHtml, toneSwalType } from "./swalTheme";
import type { Tone } from "./swalTheme";

type ToastTone = Extract<Tone, "success" | "error" | "warning" | "info">;

interface ToastOptions {
  icon?: ToastTone;
  title: string;
  /** Texto secundario bajo el título (opcional). */
  text?: string;
}

/** Los errores se quedan un poco más para dar tiempo a leerlos. */
const DURATION: Record<ToastTone, number> = {
  success: 3000,
  info: 3500,
  warning: 4500,
  error: 5000,
};

const fire = ({ icon = "success", title, text }: ToastOptions) =>
  Swal.fire({
    toast: true,
    position: "top-end",
    icon: toneSwalType(icon),
    iconHtml: toneIconHtml(icon),
    title,
    html: text ? escapeHtml(text) : undefined,
    showConfirmButton: false,
    showCloseButton: true,
    timer: DURATION[icon],
    timerProgressBar: true,
    customClass: {
      container: "app-toast-container",
      popup: `app-toast app-toast--${icon}`,
      icon: `app-toast-icon app-toast-icon--${icon}`,
      title: "app-toast-title",
      htmlContainer: "app-toast-text",
      closeButton: "app-toast-close",
      timerProgressBar: "app-toast-progress",
    },
    didOpen: (el) => {
      // Pausa la cuenta regresiva mientras el mouse está encima.
      el.onmouseenter = Swal.stopTimer;
      el.onmouseleave = Swal.resumeTimer;
    },
  });

/**
 * Avisos breves en la esquina. Compatible con `toast.fire({ icon, title })`, y con atajos:
 *   toast.success("Guardado"), toast.error("No se pudo guardar", "Detalle opcional")
 */
export const toast = {
  fire,
  success: (title: string, text?: string) => fire({ icon: "success", title, text }),
  error: (title: string, text?: string) => fire({ icon: "error", title, text }),
  warning: (title: string, text?: string) => fire({ icon: "warning", title, text }),
  info: (title: string, text?: string) => fire({ icon: "info", title, text }),
};
