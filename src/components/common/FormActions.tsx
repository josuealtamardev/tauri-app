import { useNavigate } from "react-router";
import Button from "../ui/button/Button";

interface FormActionsProps {
  /** Ruta a la que vuelve "Cancelar" (normalmente el listado). */
  cancelTo: string;
  isLoading?: boolean;
  /** true = el formulario edita (el botón dice "Actualizar"). */
  isEdit?: boolean;
  /** Texto del botón de envío; por defecto "Guardar" / "Actualizar". */
  submitText?: string;
}

/** Barra de acciones al pie de un formulario: separada por una línea y alineada a la derecha. */
export default function FormActions({ cancelTo, isLoading = false, isEdit = false, submitText }: FormActionsProps) {
  const navigate = useNavigate();

  return (
    <div className="-mx-6 -mb-6 mt-6 flex items-center justify-end gap-3 border-t border-border bg-gray-50/60 px-6 py-4 dark:bg-white/[0.02]">
      <Button type="button" variant="outline" onClick={() => navigate(cancelTo)} disabled={isLoading}>
        Cancelar
      </Button>
      <Button type="submit" variant="primary" disabled={isLoading}>
        {isLoading ? "Guardando..." : (submitText ?? (isEdit ? "Actualizar" : "Guardar"))}
      </Button>
    </div>
  );
}
