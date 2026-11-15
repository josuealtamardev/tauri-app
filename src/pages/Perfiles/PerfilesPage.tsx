import { useEffect, useMemo } from "react";

import PageMeta from "../../components/common/PageMeta";
import PageBreadcrumb from "../../components/common/PageBreadCrumb";
import PageState from "../../components/common/PageState";
import ReusableTable from "../../components/tables/ReusableTable";
import { usePerfiles } from "../../hooks/usePerfiles";
import { usePermissions } from "../../hooks/usePermissions";
import { MODULOS } from "../../utils/permissions";
import { getPerfilColumns } from "./utils/perfilTableColumns";

export default function PerfilesPage() {
  const { perfiles, loading, error, fetchPerfiles, removePerfil } = usePerfiles();
  const { can } = usePermissions();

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
        description="Un perfil agrupa los permisos que se asignan a los usuarios."
        links={[{ label: "Inicio", path: "/" }, { label: "Perfiles" }]}
      />

      <PageState loading={loading && perfiles.length === 0} error={error} onRetry={fetchPerfiles} loadingText="Cargando perfiles...">
        <ReusableTable
          title="Listado de perfiles"
          columns={columns}
          data={perfiles}
          rowKey="id"
          totalResults={perfiles.length}
          createRoute={canCreate ? "/perfiles/nuevo" : undefined}
          createText="Nuevo perfil"
        />
      </PageState>
    </>
  );
}
