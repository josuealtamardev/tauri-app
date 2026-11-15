import { useEffect, useRef } from "react";
import { useFormikContext } from "formik";

/**
 * Al intentar enviar un formulario inválido, enfoca el primer campo con error
 * (Formik no lo hace solo). Colócalo dentro de <Form>; no renderiza nada.
 */
export default function FormikFocusError() {
  const { errors, submitCount, isSubmitting, isValidating } = useFormikContext();
  const lastHandled = useRef(0);

  useEffect(() => {
    if (submitCount === lastHandled.current || isSubmitting || isValidating) return;
    lastHandled.current = submitCount;

    const first = Object.keys(errors)[0];
    if (!first) return;

    const field = document.querySelector<HTMLElement>(`[name="${first}"]`);
    field?.focus();
  }, [errors, submitCount, isSubmitting, isValidating]);

  return null;
}
