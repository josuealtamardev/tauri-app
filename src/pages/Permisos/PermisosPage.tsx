import { useEffect, useMemo } from "react";

import PageMeta from "../../components/common/PageMeta";
import PageBreadcrumb from "../../components/common/PageBreadCrumb";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faKey } from "@fortawesome/free-solid-svg-icons";
import PageState from "../../components/common/PageState";
import ReusableTable from "../../components/tables/ReusableTable";
import { usePermisos } from "../../hooks/usePermisos";
import { usePermissions } from "../../hooks/usePermissions";
import { useClientTable } from "../../hooks/useClientTable";
import type { Permiso } from "../../types/permiso";
import { MODULOS } from "../../utils/permissions";
import { getPermisoColumns } from "./utils/permisoTableColumns";

const searchText = (p: Permiso) => `${p.nombre} ${p.descripcion ?? ""}`;

const sortValue = (p: Permiso, key: string) =>
  (p as unknown as Record<string, string | number | null>)[key];

export default function PermisosPage() {
  const { permisos, loading, error, fetchPermisos, removePermiso } = usePermisos();
  const { can } = usePermissions();
  const table = useClientTable(permisos, searchText, sortValue);

  useEffect(() => {
    fetchPermisos();
  }, [fetchPermisos]);

  const canCreate = can(MODULOS.permisos, "create");
  const canUpdate = can(MODULOS.permisos, "update");
  const canDelete = can(MODULOS.permisos, "delete");

  const columns = useMemo(
    () => getPermisoColumns({ canUpdate, canDelete, onDelete: removePermiso }),
    // removePermiso se recrea en cada render; solo importa cuando cambian los permisos del usuario.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [canUpdate, canDelete]
  );

  return (
    <>
      <PageMeta title="Permisos" description="Administración de los permisos (módulos) del sistema." />
      <PageBreadcrumb
        pageTitle="Permisos"
        icon={<FontAwesomeIcon icon={faKey} className="size-5" />}
        description="Cada permiso representa un módulo del sistema."
        links={[{ label: "Inicio", path: "/" }, { label: "Permisos" }]}
      />

      <PageState loading={loading && permisos.length === 0} error={error} onRetry={fetchPermisos} loadingText="Cargando permisos...">
        <ReusableTable
          title="Listado de permisos"
          columns={columns}
          rowKey="id"
          {...table.tableProps}
          searchPlaceholder="Buscar por nombre o descripción..."
          createRoute={canCreate ? "/permisos/nuevo" : undefined}
          createText="Nuevo permiso"
        />
      </PageState>
    </>
  );
}
