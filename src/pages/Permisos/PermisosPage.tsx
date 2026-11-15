import { useEffect, useMemo } from "react";

import PageMeta from "../../components/common/PageMeta";
import PageBreadcrumb from "../../components/common/PageBreadCrumb";
import PageState from "../../components/common/PageState";
import ReusableTable from "../../components/tables/ReusableTable";
import { usePermisos } from "../../hooks/usePermisos";
import { usePermissions } from "../../hooks/usePermissions";
import { MODULOS } from "../../utils/permissions";
import { getPermisoColumns } from "./utils/permisoTableColumns";

export default function PermisosPage() {
  const { permisos, loading, error, fetchPermisos, removePermiso } = usePermisos();
  const { can } = usePermissions();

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
        description="Cada permiso representa un módulo del sistema."
        links={[{ label: "Inicio", path: "/" }, { label: "Permisos" }]}
      />

      <PageState loading={loading && permisos.length === 0} error={error} onRetry={fetchPermisos} loadingText="Cargando permisos...">
        <ReusableTable
          title="Listado de permisos"
          columns={columns}
          data={permisos}
          rowKey="id"
          totalResults={permisos.length}
          createRoute={canCreate ? "/permisos/nuevo" : undefined}
          createText="Nuevo permiso"
        />
      </PageState>
    </>
  );
}
