import React from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faCheck, faMinus, faShieldHalved } from "@fortawesome/free-solid-svg-icons";
import { ThemeToggleButton } from "../../components/common/ThemeToggleButton";
import BrandLogo from "../../components/common/BrandLogo";

/** Vista previa decorativa de la matriz de permisos. */
const preview = [
  { modulo: "Usuarios", acciones: [true, true, true, false] },
  { modulo: "Perfiles", acciones: [true, true, false, false] },
  { modulo: "Permisos", acciones: [true, false, false, false] },
];
const columnas = ["Leer", "Crear", "Editar", "Elim."];

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="relative z-1 min-h-screen bg-background">
      <div className="flex min-h-screen w-full flex-col lg:flex-row">
        {/* ---------- Panel del formulario ---------- */}
        <div className="relative flex w-full flex-col overflow-hidden px-6 py-6 sm:px-12 lg:w-1/2">
          {/* Resplandor de fondo */}
          <div className="pointer-events-none absolute -left-24 -top-24 size-96 rounded-full bg-primary-soft blur-3xl" />

          <div className="relative flex items-center justify-between gap-3">
            <BrandLogo />
            <ThemeToggleButton />
          </div>

          <div className="relative flex flex-1 flex-col justify-center py-10">{children}</div>

          <p className="relative text-center text-theme-xs text-muted-foreground">
            © {new Date().getFullYear()} Laboratorio Piedad. Todos los derechos reservados.
          </p>
        </div>

        {/* ---------- Panel de marca ---------- */}
        <div className="relative hidden w-full overflow-hidden bg-gradient-to-br from-brand-500 via-brand-700 to-brand-950 dark:from-brand-800 dark:via-brand-900 dark:to-gray-950 lg:flex lg:w-1/2 lg:items-center lg:justify-center">
          <div className="pointer-events-none absolute -right-24 -top-24 size-96 rounded-full bg-white/10 blur-2xl" />
          <div className="pointer-events-none absolute -bottom-32 -left-20 size-[28rem] rounded-full bg-brand-400/20 blur-3xl" />
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_1px_1px,rgba(255,255,255,0.12)_1px,transparent_0)] [background-size:28px_28px]" />

          <div className="relative z-1 w-full max-w-md px-8">
            <h2 className="font-heading text-title-sm font-bold leading-tight text-white">
              Controla quién accede y qué puede hacer
            </h2>
            <p className="mt-2 text-theme-sm text-white/70">
              Usuarios, perfiles y permisos en un solo lugar.
            </p>

            {/* Tarjeta de vista previa */}
            <div className="relative mt-8 pb-8">
              <div className="rounded-2xl border border-white/20 bg-white/10 p-5 shadow-theme-xl backdrop-blur-md">
                <div className="mb-4 flex items-center justify-between">
                  <span className="text-theme-sm font-semibold text-white">Mis permisos</span>
                  <span className="rounded-full bg-white/15 px-2.5 py-0.5 text-theme-xs text-white/80">
                    administrador
                  </span>
                </div>

                <table className="w-full text-theme-xs text-white">
                  <thead>
                    <tr className="text-left text-white/60">
                      <th className="pb-2 font-medium">Módulo</th>
                      {columnas.map((c) => (
                        <th key={c} className="pb-2 text-center font-medium">
                          {c}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {preview.map((fila) => (
                      <tr key={fila.modulo} className="border-t border-white/10">
                        <td className="py-2.5 font-medium">{fila.modulo}</td>
                        {fila.acciones.map((ok, i) => (
                          <td key={i} className="py-2.5 text-center">
                            {ok ? (
                              <span className="inline-flex size-5 items-center justify-center rounded-full bg-success-400/90 text-white">
                                <FontAwesomeIcon icon={faCheck} className="size-2.5" />
                              </span>
                            ) : (
                              <FontAwesomeIcon icon={faMinus} className="size-2.5 text-white/30" />
                            )}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Insignia flotante */}
              <div className="absolute -bottom-10 -right-3 flex items-center gap-2.5 rounded-xl border border-white/20 bg-white px-3.5 py-2.5 shadow-theme-lg dark:bg-gray-900">
                <span className="flex size-8 items-center justify-center rounded-lg bg-success-50 text-success-600 dark:bg-success-500/15 dark:text-success-400">
                  <FontAwesomeIcon icon={faShieldHalved} className="size-3.5" />
                </span>
                <span>
                  <span className="block text-theme-xs font-semibold text-gray-800 dark:text-white/90">
                    Acceso seguro
                  </span>
                  <span className="block text-theme-xs text-gray-500 dark:text-gray-400">
                    Sesión protegida con JWT
                  </span>
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
