import { useState } from "react";
import { useAuth } from "../../hooks/useAuth";
import Label from "../form/Label";
import Input from "../form/input/InputField";
import Button from "../ui/button/Button";
import BrandMark from "../common/BrandMark";

import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faCircleExclamation,
  faEye,
  faEyeSlash,
  faTriangleExclamation,
} from "@fortawesome/free-solid-svg-icons";

export default function SignInForm() {
  const { startLogin, error, clearError } = useAuth();

  const [showPassword, setShowPassword] = useState(false);
  const [capsLock, setCapsLock] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const canSubmit = email.trim() !== "" && password !== "" && !loading;

  // Al escribir se descarta el error anterior para no confundir con el intento nuevo.
  const handleChange = (setter: (value: string) => void) => (e: React.ChangeEvent<HTMLInputElement>) => {
    if (error) clearError();
    setter(e.target.value);
  };

  const handlePasswordKey = (e: React.KeyboardEvent<HTMLInputElement>) => {
    setCapsLock(e.getModifierState("CapsLock"));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canSubmit) return;

    setLoading(true);
    try {
      await startLogin({ email: email.trim(), password });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col flex-1 px-6 sm:px-0">
      <div className="flex flex-col justify-center flex-1 w-full max-w-md mx-auto">
        <div className="mb-8 flex flex-col items-center text-center lg:items-start lg:text-left">
          <BrandMark className="mb-6 size-12 text-xl lg:hidden" />
          <h1 className="mb-2 font-semibold text-gray-800 text-title-sm dark:text-white/90 sm:text-title-md">
            Iniciar Sesión
          </h1>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            Ingresa tu usuario o correo electrónico y tu contraseña para continuar.
          </p>
        </div>

        <form onSubmit={handleSubmit} noValidate>
          <div className="space-y-5">
            {error && (
              <div
                role="alert"
                className="flex items-start gap-3 rounded-lg border border-error-200 bg-error-50 px-4 py-3 text-sm text-error-700 dark:border-error-500/30 dark:bg-error-500/10 dark:text-error-400"
              >
                <FontAwesomeIcon icon={faCircleExclamation} className="mt-0.5 size-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <div>
              <Label htmlFor="login">
                Usuario o correo <span className="text-error-500">*</span>
              </Label>
              <Input
                id="login"
                name="login"
                type="text"
                placeholder="Usuario o correo electrónico"
                autoComplete="username"
                autoFocus
                value={email}
                error={Boolean(error)}
                onChange={handleChange(setEmail)}
              />
            </div>

            <div>
              <Label htmlFor="password">
                Contraseña <span className="text-error-500">*</span>
              </Label>
              <div className="relative">
                <Input
                  id="password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  placeholder="Escribe tu contraseña"
                  autoComplete="current-password"
                  value={password}
                  error={Boolean(error)}
                  onChange={handleChange(setPassword)}
                  onKeyUp={handlePasswordKey}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? "Ocultar contraseña" : "Mostrar contraseña"}
                  data-testid="password-toggle"
                  className="absolute z-30 -translate-y-1/2 cursor-pointer right-4 top-1/2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
                >
                  <FontAwesomeIcon icon={showPassword ? faEyeSlash : faEye} className="size-5" />
                </button>
              </div>
              {capsLock && (
                <p className="mt-1.5 flex items-center gap-1.5 text-xs text-warning-600 dark:text-warning-400">
                  <FontAwesomeIcon icon={faTriangleExclamation} className="size-3.5" />
                  Bloq Mayús está activado
                </p>
              )}
            </div>

            <Button type="submit" className="w-full" size="md" disabled={!canSubmit}>
              {loading && (
                <span
                  aria-hidden="true"
                  className="size-4 animate-spin rounded-full border-2 border-white/40 border-t-white"
                />
              )}
              {loading ? "Iniciando Sesión..." : "Iniciar Sesión"}
            </Button>
          </div>
        </form>

        <p className="mt-10 text-center text-xs text-gray-400 dark:text-gray-500 lg:text-left">
          © {new Date().getFullYear()} Laboratorio Piedad
        </p>
      </div>
    </div>
  );
}
