import { useState } from "react";
import { useAuth } from "../../hooks/useAuth";
import FormField from "../form/FormField";
import Input from "../form/input/InputField";
import PasswordInput from "../form/input/PasswordInput";
import Button from "../ui/button/Button";

import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faArrowRight,
  faCircleExclamation,
  faLock,
  faTriangleExclamation,
  faUser,
} from "@fortawesome/free-solid-svg-icons";

export default function SignInForm() {
  const { startLogin, error, clearError } = useAuth();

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

  const handlePasswordKey = (e: React.KeyboardEvent<HTMLElement>) => {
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
    <div className="mx-auto w-full max-w-md rounded-2xl border border-border bg-surface p-6 shadow-theme-lg sm:p-8">
      <div className="mb-6 text-center">
        <span className="mx-auto mb-4 flex size-12 items-center justify-center rounded-2xl bg-primary-soft text-primary">
          <FontAwesomeIcon icon={faLock} className="size-5" />
        </span>
        <h1 className="mb-1.5 font-heading text-2xl font-semibold text-foreground">Bienvenido de nuevo</h1>
        <p className="text-control text-muted-foreground">
          Ingresa tu usuario o correo electrónico y tu contraseña para continuar.
        </p>
      </div>

      <form onSubmit={handleSubmit} noValidate>
        <div className="space-y-4">
          {error && (
            <div
              role="alert"
              className="flex items-start gap-3 rounded-lg border border-error-200 bg-error-50 px-4 py-3 text-sm text-error-700 dark:border-error-500/30 dark:bg-error-500/10 dark:text-error-400"
            >
              <FontAwesomeIcon icon={faCircleExclamation} className="mt-0.5 size-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <FormField label="Usuario o correo" htmlFor="login" required>
            <Input
              id="login"
              name="login"
              type="text"
              placeholder="Usuario o correo electrónico"
              autoComplete="username"
              autoFocus
              startIcon={<FontAwesomeIcon icon={faUser} className="size-3.5" />}
              value={email}
              error={Boolean(error)}
              onChange={handleChange(setEmail)}
            />
          </FormField>

          <div onKeyUp={handlePasswordKey}>
            <FormField label="Contraseña" htmlFor="password" required>
              <PasswordInput
                id="password"
                name="password"
                placeholder="Escribe tu contraseña"
                autoComplete="current-password"
                startIcon={<FontAwesomeIcon icon={faLock} className="size-3.5" />}
                value={password}
                error={Boolean(error)}
                onChange={handleChange(setPassword)}
              />
            </FormField>
            {capsLock && (
              <p className="mt-1.5 flex items-center gap-1.5 text-theme-xs text-warning-600 dark:text-warning-400">
                <FontAwesomeIcon icon={faTriangleExclamation} className="size-3.5" />
                Bloq Mayús está activado
              </p>
            )}
          </div>

          <Button type="submit" className="mt-2 w-full" size="md" disabled={!canSubmit}>
            {loading ? (
              <>
                <span
                  aria-hidden="true"
                  className="size-4 animate-spin rounded-full border-2 border-white/40 border-t-white"
                />
                Iniciando Sesión...
              </>
            ) : (
              <>
                Iniciar Sesión <FontAwesomeIcon icon={faArrowRight} />
              </>
            )}
          </Button>
        </div>
      </form>

      <p className="mt-6 text-center text-theme-xs text-muted-foreground">
        ¿Problemas para acceder? Contacta al administrador del sistema.
      </p>
    </div>
  );
}
