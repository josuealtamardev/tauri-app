import type React from "react";
import type { FocusEvent, FC, ReactNode } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faCircleCheck, faCircleExclamation } from "@fortawesome/free-solid-svg-icons";
import { getFieldClasses, hintClasses } from "../fieldStyles";

interface InputProps {
  type?: "text" | "number" | "email" | "password" | "date" | "time" | string;
  id?: string;
  name?: string;
  placeholder?: string;
  value?: string | number;
  onChange?: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onBlur?: (e: FocusEvent<HTMLInputElement>) => void;
  className?: string;
  min?: string;
  max?: string;
  step?: number;
  disabled?: boolean;
  readOnly?: boolean;
  success?: boolean;
  error?: boolean;
  hint?: string;
  autoComplete?: string;
  autoFocus?: boolean;
  maxLength?: number;
  /** Icono (o cualquier nodo) dentro del campo, a la izquierda. */
  startIcon?: ReactNode;
  /** Elemento dentro del campo, a la derecha (p. ej. el botón de ver contraseña). */
  endAdornment?: ReactNode;
}

const Input: FC<InputProps> = ({
  type = "text",
  id,
  name,
  placeholder,
  value,
  onChange,
  onBlur,
  className = "",
  min,
  max,
  step,
  disabled = false,
  readOnly = false,
  success = false,
  error = false,
  hint,
  autoComplete,
  autoFocus,
  maxLength,
  startIcon,
  endAdornment,
}) => {
  const padding = `${startIcon ? "pl-9" : "pl-3"} ${endAdornment ? "pr-10" : "pr-3"}`;

  return (
    <div>
      <div className="relative">
        {startIcon && (
          <span className="pointer-events-none absolute left-3 top-1/2 z-1 flex -translate-y-1/2 items-center text-gray-400">
            {startIcon}
          </span>
        )}

        <input
          type={type}
          id={id}
          name={name}
          placeholder={placeholder}
          value={value}
          onChange={onChange}
          onBlur={onBlur}
          min={min}
          max={max}
          step={step}
          disabled={disabled}
          readOnly={readOnly}
          autoComplete={autoComplete}
          autoFocus={autoFocus}
          maxLength={maxLength}
          aria-invalid={error || undefined}
          className={`h-control appearance-none py-1.5 ${padding} ${getFieldClasses({
            error,
            success,
            disabled,
          })} ${className}`}
        />

        {endAdornment && (
          <span className="absolute right-2 top-1/2 z-1 flex -translate-y-1/2 items-center">
            {endAdornment}
          </span>
        )}
      </div>

      {hint && (
        <p className={hintClasses(error ? "error" : success ? "success" : "muted")}>
          {(error || success) && (
            <FontAwesomeIcon
              icon={error ? faCircleExclamation : faCircleCheck}
              className="mt-0.5 size-3 shrink-0"
            />
          )}
          {hint}
        </p>
      )}
    </div>
  );
};

export default Input;
