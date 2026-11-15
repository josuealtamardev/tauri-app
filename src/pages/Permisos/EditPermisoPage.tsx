import { useCallback, useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import PageMeta from "../../components/common/PageMeta";
import PageBreadcrumb from "../../components/common/PageBreadCrumb";
import PageState from "../../components/common/PageState";
import { usePermisos } from "../../hooks/usePermisos";
import type { Permiso } from "../../types/permiso";
import { getErrorMessage } from "../../utils/getErrorMessage";
import PermisoForm from "./components/PermisoForm";
import { permisoToFormValues } from "./utils/permisoFormConfig";

export default function EditPermisoPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { getPermiso, updatePermiso } = usePermisos();

  const [permiso, setPermiso] = useState<Permiso | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setPermiso(await getPermiso(Number(id)));
    } catch (err) {
      setError(getErrorMessage(err, "No se pudo cargar el permiso"));
    } finally {
      setLoading(false);
    }
  }, [getPermiso, id]);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <>
      <PageMeta title="Editar permiso" description="Editar un permiso del sistema." />
      <PageBreadcrumb
        pageTitle="Editar permiso"
        links={[{ label: "Inicio", path: "/" }, { label: "Permisos", path: "/permisos" }, { label: "Editar" }]}
      />

      <div className="max-w-2xl rounded-xl border border-gray-200 bg-white p-6 dark:border-white/[0.05] dark:bg-white/[0.03]">
        <PageState loading={loading} error={error} onRetry={load} loadingText="Cargando permiso...">
          {permiso && (
            <PermisoForm
              initialValues={permisoToFormValues(permiso)}
              submitText="Guardar cambios"
              onSubmit={async (values) => {
                const ok = await updatePermiso(permiso.id, values);
                if (ok) navigate("/permisos");
                return ok;
              }}
            />
          )}
        </PageState>
      </div>
    </>
  );
}
