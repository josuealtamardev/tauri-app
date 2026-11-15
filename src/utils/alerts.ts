import Swal from "sweetalert2";

export const showAlert = (
  title: string,
  text: string,
  type: "success" | "error" | "warning" = "success"
) => {
  if (typeof window !== "undefined") {
    Swal.fire({
      title,
      text,
      icon: type,
      confirmButtonText: "Aceptar",
      confirmButtonColor:
        type === "success"
          ? "#2563EB" // azul
          : type === "error"
          ? "#DC2626" // rojo
          : "#FBBF24", // amarillo para warning
    });
  }
};

// Funciones helper para cada tipo
export const showSuccess = (title: string, text: string) =>
  showAlert(title, text, "success");

export const showError = (title: string, text: string) =>
  showAlert(title, text, "error");

export const showWarning = (title: string, text: string) =>
  showAlert(title, text, "warning");

/** Aviso breve y discreto (esquina superior derecha) que se cierra solo. */
export const showToast = (message: string, type: "success" | "error" | "info" = "success") => {
  Swal.fire({
    toast: true,
    position: "top-end",
    icon: type,
    title: message,
    showConfirmButton: false,
    timer: 2500,
    timerProgressBar: true,
  });
};

/** Pide confirmación antes de una acción destructiva. Devuelve `true` si el usuario confirma. */
export const confirmAction = async (title: string, text: string, confirmText = "Eliminar"): Promise<boolean> => {
  const result = await Swal.fire({
    icon: "warning",
    title,
    text,
    showCancelButton: true,
    confirmButtonText: confirmText,
    cancelButtonText: "Cancelar",
    confirmButtonColor: "#DC2626",
    reverseButtons: true,
  });
  return result.isConfirmed;
};
