import { useEffect, useMemo } from "react";

import PageMeta from "../../components/common/PageMeta";
import PageBreadcrumb from "../../components/common/PageBreadCrumb";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faIdBadge } from "@fortawesome/free-solid-svg-icons";
import PageState from "../../components/common/PageState";
import ReusableTable from "../../components/tables/ReusableTable";
import { usePerfiles } from "../../hooks/usePerfiles";
import { usePermissions } from "../../hooks/usePermissions";
import { useClientTable } from "../../hooks/useClientTable";
import type { Perfil } from "../../types/perfil";
import { MODULOS } from "../../utils/permissions";
import { getPerfilColumns } from "./utils/perfilTableColumns";

const searchText = (p: Perfil) => `${p.nombre} ${p.descripcion ?? ""}`;

const sortValue = (p: Perfil, key: string) => {
  if (key === "modulos") return p.permisos?.length ?? 0;
  return (p as unknown as Record<string, string | number | null>)[key];
};

export default function PerfilesPage() {
  const { perfiles, loading, error, fetchPerfiles, removePerfil } = usePerfiles();
  const { can } = usePermissions();
  const table = useClientTable(perfiles, searchText, sortValue);

  useEffect(() => {
    fetchPerfiles();
  }, [fetchPerfiles]);

  const canCreate = can(MODULOS.perfiles, "create");
  const canUpdate = can(MODULOS.perfiles, "update");
  const canDelete = can(MODULOS.perfiles, "delete");

  const columns = useMemo(
    () => getPerfilColumns({ canUpdate, canDelete, onDelete: removePerfil }),
    // removePerfil se recrea en cada render; solo importa cuando cambian los permisos del usuario.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [canUpdate, canDelete]
  );

  return (
    <>
      <PageMeta title="Perfiles" description="Administración de los perfiles de usuario." />
      <PageBreadcrumb
        pageTitle="Perfiles"
        icon={<FontAwesomeIcon icon={faIdBadge} className="size-5" />}
        description="Un perfil agrupa los permisos que se asignan a los usuarios."
        links={[{ label: "Inicio", path: "/" }, { label: "Perfiles" }]}
      />

      <PageState loading={loading && perfiles.length === 0} error={error} onRetry={fetchPerfiles} loadingText="Cargando perfiles...">
        <ReusableTable
          title="Listado de perfiles"
          columns={columns}
          rowKey="id"
          {...table.tableProps}
          searchPlaceholder="Buscar por nombre o descripción..."
          createRoute={canCreate ? "/perfiles/nuevo" : undefined}
          createText="Nuevo perfil"
        />
      </PageState>
    </>
  );
}
