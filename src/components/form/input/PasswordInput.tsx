import { useState } from "react";
import type { ComponentProps, FC } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faEye, faEyeSlash } from "@fortawesome/free-solid-svg-icons";
import Input from "./InputField";

type PasswordInputProps = Omit<ComponentProps<typeof Input>, "type" | "endAdornment">;

/** Input de contraseña con botón para mostrar u ocultar el texto. */
const PasswordInput: FC<PasswordInputProps> = (props) => {
  const [visible, setVisible] = useState(false);

  return (
    <Input
      {...props}
      type={visible ? "text" : "password"}
      endAdornment={
        <button
          type="button"
          onClick={() => setVisible((v) => !v)}
          aria-label={visible ? "Ocultar contraseña" : "Mostrar contraseña"}
          aria-pressed={visible}
          data-testid="password-toggle"
          disabled={props.disabled}
          className="flex size-7 items-center justify-center rounded-md text-gray-400 transition-colors hover:bg-gray-100 hover:text-gray-600 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-brand-500/30 disabled:cursor-not-allowed dark:hover:bg-white/5 dark:hover:text-gray-300"
        >
          <FontAwesomeIcon icon={visible ? faEyeSlash : faEye} className="size-4" />
        </button>
      }
    />
  );
};

export default PasswordInput;
