import React from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faCircleExclamation } from "@fortawesome/free-solid-svg-icons";
import { getFieldClasses, hintClasses } from "../fieldStyles";

interface TextareaProps {
  id?: string;
  name?: string;
  placeholder?: string;
  rows?: number;
  value?: string;
  onChange?: (value: string) => void;
  onBlur?: (e: React.FocusEvent<HTMLTextAreaElement>) => void;
  className?: string;
  disabled?: boolean;
  error?: boolean;
  hint?: string;
  /** Límite de caracteres; con `showCount` se muestra el contador. */
  maxLength?: number;
  showCount?: boolean;
}

const TextArea: React.FC<TextareaProps> = ({
  id,
  name,
  placeholder = "",
  rows = 3,
  value = "",
  onChange,
  onBlur,
  className = "",
  disabled = false,
  error = false,
  hint = "",
  maxLength,
  showCount = false,
}) => {
  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    if (onChange) {
      onChange(e.target.value);
    }
  };

  const nearLimit = maxLength !== undefined && value.length >= maxLength * 0.9;

  return (
    <div>
      <textarea
        id={id}
        name={name ?? id}
        placeholder={placeholder}
        rows={rows}
        value={value}
        onChange={handleChange}
        onBlur={onBlur}
        disabled={disabled}
        maxLength={maxLength}
        aria-invalid={error || undefined}
        className={`min-h-20 resize-y px-3 py-2 ${getFieldClasses({ error, disabled })} ${className}`}
      />

      {(hint || (showCount && maxLength !== undefined)) && (
        <div className="flex items-start justify-between gap-3">
          {hint ? (
            <p className={hintClasses(error ? "error" : "muted")}>
              {error && <FontAwesomeIcon icon={faCircleExclamation} className="mt-0.5 size-3 shrink-0" />}
              {hint}
            </p>
          ) : (
            <span />
          )}
          {showCount && maxLength !== undefined && (
            <span
              className={`mt-1.5 shrink-0 text-theme-xs tabular-nums ${
                nearLimit ? "text-warning-600 dark:text-warning-400" : "text-muted-foreground"
              }`}
            >
              {value.length}/{maxLength}
            </span>
          )}
        </div>
      )}
    </div>
  );
};

export default TextArea;
