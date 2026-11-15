import type { ComponentProps } from "react";
import { useField } from "formik";
import FormField from "./FormField";
import Input from "./input/InputField";
import PasswordInput from "./input/PasswordInput";

type InputProps = Omit<ComponentProps<typeof Input>, "value" | "onChange" | "onBlur" | "error" | "hint" | "name">;

interface FormikFieldProps extends InputProps {
  name: string;
  label: string;
  required?: boolean;
  /** Texto de ayuda bajo el campo (se reemplaza por el error cuando lo hay). */
  hint?: string;
  /** Usa el campo de contraseña con botón de mostrar/ocultar. */
  password?: boolean;
  className?: string;
}

/** Campo de texto de Formik con etiqueta, asterisco de obligatorio, ayuda y error ya resueltos. */
export default function FormikField({ name, label, required, hint, password, id, className, ...inputProps }: FormikFieldProps) {
  const [field, meta] = useField(name);
  const fieldId = id ?? name;
  const error = meta.touched && meta.error ? meta.error : null;
  const Control = password ? PasswordInput : Input;

  return (
    <FormField label={label} htmlFor={fieldId} required={required} error={error} hint={hint} className={className}>
      <Control {...inputProps} {...field} id={fieldId} error={Boolean(error)} />
    </FormField>
  );
}
