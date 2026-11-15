import { useEffect, useMemo } from "react";

import PageMeta from "../../components/common/PageMeta";
import PageBreadcrumb from "../../components/common/PageBreadCrumb";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faUsers } from "@fortawesome/free-solid-svg-icons";
import PageState from "../../components/common/PageState";
import ReusableTable from "../../components/tables/ReusableTable";
import { useAuth } from "../../hooks/useAuth";
import { usePermissions } from "../../hooks/usePermissions";
import { useUsuarios } from "../../hooks/useUsuarios";
import { useClientTable } from "../../hooks/useClientTable";
import type { Usuario } from "../../types/usuario";
import { formatFullName } from "../../utils/formatters";
import { MODULOS } from "../../utils/permissions";
import { getUsuarioColumns } from "./utils/usuarioTableColumns";

const searchText = (u: Usuario) =>
  [u.usuario, formatFullName(u), u.email, u.is_activo ? "activo" : "inactivo", ...u.perfiles.map((p) => p.nombre)].join(" ");

const sortValue = (u: Usuario, key: string) => {
  switch (key) {
    case "nombre":
      return formatFullName(u);
    case "estado":
      return u.is_activo;
    default:
      return (u as unknown as Record<string, string>)[key];
  }
};

export default function UsuariosPage() {
  const { usuarios, loading, error, fetchUsuarios, removeUsuario } = useUsuarios();
  const { user } = useAuth();
  const { can } = usePermissions();
  const table = useClientTable(usuarios, searchText, sortValue);

  useEffect(() => {
    fetchUsuarios();
  }, [fetchUsuarios]);

  const canCreate = can(MODULOS.usuarios, "create");
  const canUpdate = can(MODULOS.usuarios, "update");
  const canDelete = can(MODULOS.usuarios, "delete");
  const currentUserId = user?.id;

  const columns = useMemo(
    () => getUsuarioColumns({ canUpdate, canDelete, onDelete: removeUsuario, currentUserId }),
    // removeUsuario se recrea en cada render; solo importa cuando cambian los permisos o el usuario.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [canUpdate, canDelete, currentUserId]
  );

  return (
    <>
      <PageMeta title="Usuarios" description="Administración de los usuarios del sistema." />
      <PageBreadcrumb
        pageTitle="Usuarios"
        icon={<FontAwesomeIcon icon={faUsers} className="size-5" />}
        description="Personas que pueden iniciar sesión en el sistema."
        links={[{ label: "Inicio", path: "/" }, { label: "Usuarios" }]}
      />

      <PageState loading={loading && usuarios.length === 0} error={error} onRetry={fetchUsuarios} loadingText="Cargando usuarios...">
        <ReusableTable
          title="Listado de usuarios"
          columns={columns}
          rowKey="id"
          {...table.tableProps}
          searchPlaceholder="Buscar por usuario, nombre, correo o perfil..."
          createRoute={canCreate ? "/usuarios/nuevo" : undefined}
          createText="Nuevo usuario"
        />
      </PageState>
    </>
  );
}
