import type { ReactNode } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faCircleExclamation } from "@fortawesome/free-solid-svg-icons";
import Label from "./Label";
import { hintClasses } from "./fieldStyles";

interface FormFieldProps {
  label: string;
  /** `id` del control: enlaza la etiqueta con él. */
  htmlFor: string;
  required?: boolean;
  /** Mensaje de error (si viene, reemplaza a `hint`). Acepta el `touched && errors` de Formik tal cual. */
  error?: string | false | null;
  /** Texto de ayuda bajo el campo. */
  hint?: string;
  className?: string;
  children: ReactNode;
}

/**
 * Envuelve un control con su etiqueta, el indicador de obligatorio y el mensaje de error o ayuda.
 * Los controles reciben `error` (booleano) solo para pintar el borde; el texto lo muestra FormField.
 */
export default function FormField({
  label,
  htmlFor,
  required = false,
  error,
  hint,
  className = "",
  children,
}: FormFieldProps) {
  return (
    <div className={className}>
      <Label htmlFor={htmlFor} required={required}>
        {label}
      </Label>

      {children}

      {error ? (
        <p role="alert" className={hintClasses("error")}>
          <FontAwesomeIcon icon={faCircleExclamation} className="mt-0.5 size-3 shrink-0" />
          {error}
        </p>
      ) : hint ? (
        <p className={hintClasses("muted")}>{hint}</p>
      ) : null}
    </div>
  );
}
