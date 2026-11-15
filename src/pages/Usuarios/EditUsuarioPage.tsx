import { useCallback, useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import PageMeta from "../../components/common/PageMeta";
import PageBreadcrumb from "../../components/common/PageBreadCrumb";
import PageState from "../../components/common/PageState";
import { usePermissions } from "../../hooks/usePermissions";
import { useUsuarios } from "../../hooks/useUsuarios";
import type { Usuario } from "../../types/usuario";
import { getErrorMessage } from "../../utils/getErrorMessage";
import UsuarioForm from "./components/UsuarioForm";
import { buildUpdateDto, usuarioToFormValues } from "./utils/usuarioFormConfig";

export default function EditUsuarioPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { getUsuario, updateUsuario } = useUsuarios();
  const { isAdmin } = usePermissions();

  const [usuario, setUsuario] = useState<Usuario | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setUsuario(await getUsuario(Number(id)));
    } catch (err) {
      setError(getErrorMessage(err, "No se pudo cargar el usuario"));
    } finally {
      setLoading(false);
    }
  }, [getUsuario, id]);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <>
      <PageMeta title="Editar usuario" description="Editar un usuario del sistema." />
      <PageBreadcrumb
        pageTitle="Editar usuario"
        links={[{ label: "Inicio", path: "/" }, { label: "Usuarios", path: "/usuarios" }, { label: "Editar" }]}
      />

      <div className="max-w-4xl rounded-xl border border-gray-200 bg-white p-6 dark:border-white/[0.05] dark:bg-white/[0.03]">
        <PageState loading={loading} error={error} onRetry={load} loadingText="Cargando usuario...">
          {usuario && (
            <UsuarioForm
              initialValues={usuarioToFormValues(usuario)}
              isEdit
              isAdmin={isAdmin}
              submitText="Guardar cambios"
              onSubmit={async (values) => {
                const ok = await updateUsuario(usuario.id, buildUpdateDto(values, isAdmin));
                if (ok) navigate("/usuarios");
                return ok;
              }}
            />
          )}
        </PageState>
      </div>
    </>
  );
}
