import { useEffect } from "react";
import { Link } from "react-router-dom";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faIdBadge, faKey, faUsers } from "@fortawesome/free-solid-svg-icons";
import type { IconDefinition } from "@fortawesome/fontawesome-svg-core";

import PageMeta from "../../components/common/PageMeta";
import { useAuth } from "../../hooks/useAuth";
import { usePermissions } from "../../hooks/usePermissions";
import { usePerfiles } from "../../hooks/usePerfiles";
import { usePermisos } from "../../hooks/usePermisos";
import { useUsuarios } from "../../hooks/useUsuarios";
import { formatFullName } from "../../utils/formatters";
import { MODULOS } from "../../utils/permissions";

interface StatCardProps {
  title: string;
  total: number;
  loading: boolean;
  error: string | null;
  to: string;
  icon: IconDefinition;
}

function StatCard({ title, total, loading, error, to, icon }: StatCardProps) {
  return (
    <Link
      to={to}
      className="rounded-2xl border border-gray-200 bg-white p-5 transition hover:shadow-theme-md dark:border-gray-800 dark:bg-white/[0.03]"
    >
      <span className="flex size-12 items-center justify-center rounded-xl bg-brand-50 text-brand-500 dark:bg-brand-500/15">
        <FontAwesomeIcon icon={icon} />
      </span>
      <p className="mt-5 text-sm text-gray-500 dark:text-gray-400">{title}</p>
      <p className="mt-1 text-3xl font-semibold text-gray-800 dark:text-white/90">
        {loading ? "…" : error ? "—" : total}
      </p>
    </Link>
  );
}

export default function Home() {
  const { user } = useAuth();
  const { can } = usePermissions();
  const usuarios = useUsuarios();
  const perfiles = usePerfiles();
  const permisos = usePermisos();

  const verUsuarios = can(MODULOS.usuarios);
  const verPerfiles = can(MODULOS.perfiles);
  const verPermisos = can(MODULOS.permisos);

  const { fetchUsuarios } = usuarios;
  const { fetchPerfiles } = perfiles;
  const { fetchPermisos } = permisos;

  // Solo se consulta lo que el usuario tiene permiso de ver.
  useEffect(() => {
    if (verUsuarios) fetchUsuarios();
  }, [verUsuarios, fetchUsuarios]);
  useEffect(() => {
    if (verPerfiles) fetchPerfiles();
  }, [verPerfiles, fetchPerfiles]);
  useEffect(() => {
    if (verPermisos) fetchPermisos();
  }, [verPermisos, fetchPermisos]);

  const nombre = formatFullName(user);
  const nombresPerfiles = user?.perfiles?.map((p) => p.nombre).join(", ");
  const activos = usuarios.usuarios.filter((u) => u.is_activo).length;

  return (
    <>
      <PageMeta title="Inicio" description="Panel principal de Laboratorio Piedad." />

      <div className="mb-8">
        <h1 className="text-2xl font-semibold text-gray-800 dark:text-white/90">
          ¡Bienvenido{nombre ? `, ${nombre}` : ""}!
        </h1>
        <p className="mt-1 text-gray-500 dark:text-gray-400">Laboratorio Piedad</p>
        {nombresPerfiles && (
          <p className="mt-1 text-sm capitalize text-gray-400 dark:text-gray-500">
            Perfil: {nombresPerfiles}
          </p>
        )}
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {verUsuarios && (
          <StatCard
            title="Usuarios"
            total={usuarios.usuarios.length}
            loading={usuarios.loading && usuarios.usuarios.length === 0}
            error={usuarios.error}
            to="/usuarios"
            icon={faUsers}
          />
        )}
        {verUsuarios && (
          <StatCard
            title="Usuarios activos"
            total={activos}
            loading={usuarios.loading && usuarios.usuarios.length === 0}
            error={usuarios.error}
            to="/usuarios"
            icon={faUsers}
          />
        )}
        {verPerfiles && (
          <StatCard
            title="Perfiles"
            total={perfiles.perfiles.length}
            loading={perfiles.loading && perfiles.perfiles.length === 0}
            error={perfiles.error}
            to="/perfiles"
            icon={faIdBadge}
          />
        )}
        {verPermisos && (
          <StatCard
            title="Permisos"
            total={permisos.permisos.length}
            loading={permisos.loading && permisos.permisos.length === 0}
            error={permisos.error}
            to="/permisos"
            icon={faKey}
          />
        )}
      </div>

      {!verUsuarios && !verPerfiles && !verPermisos && (
        <p className="text-sm text-gray-500 dark:text-gray-400">
          Tu perfil aún no tiene módulos asignados.
        </p>
      )}
    </>
  );
}
