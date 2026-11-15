import { useCallback, useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import PageMeta from "../../components/common/PageMeta";
import PageBreadcrumb from "../../components/common/PageBreadCrumb";
import PageState from "../../components/common/PageState";
import { usePerfiles } from "../../hooks/usePerfiles";
import { usePermissions } from "../../hooks/usePermissions";
import type { Perfil } from "../../types/perfil";
import { getErrorMessage } from "../../utils/getErrorMessage";
import PerfilForm from "./components/PerfilForm";
import { perfilToFormValues } from "./utils/perfilFormConfig";

export default function EditPerfilPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { getPerfil, updatePerfil } = usePerfiles();
  const { isAdmin } = usePermissions();

  const [perfil, setPerfil] = useState<Perfil | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setPerfil(await getPerfil(Number(id)));
    } catch (err) {
      setError(getErrorMessage(err, "No se pudo cargar el perfil"));
    } finally {
      setLoading(false);
    }
  }, [getPerfil, id]);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <>
      <PageMeta title="Editar perfil" description="Editar un perfil de usuario." />
      <PageBreadcrumb
        pageTitle="Editar perfil"
        links={[{ label: "Inicio", path: "/" }, { label: "Perfiles", path: "/perfiles" }, { label: "Editar" }]}
      />

      <div className="max-w-4xl rounded-2xl border border-border bg-surface p-6 shadow-theme-xs">
        <PageState loading={loading} error={error} onRetry={load} loadingText="Cargando perfil...">
          {perfil && (
            <PerfilForm
              initialValues={perfilToFormValues(perfil)}
              initialPermisos={perfil.permisos}
              isAdmin={isAdmin}
              submitText="Guardar cambios"
              onSubmit={async (values, permisos) => {
                const ok = await updatePerfil(perfil.id, values, permisos);
                if (ok) navigate("/perfiles");
                return ok;
              }}
            />
          )}
        </PageState>
      </div>
    </>
  );
}
