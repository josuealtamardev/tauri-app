import { useNavigate } from "react-router-dom";

import PageMeta from "../../components/common/PageMeta";
import FormPageBreadcrumb from "../../components/common/FormPageBreadcrumb";
import { usePerfiles } from "../../hooks/usePerfiles";
import { usePermissions } from "../../hooks/usePermissions";
import PerfilForm from "./components/PerfilForm";
import { perfilInitialValues } from "./utils/perfilFormConfig";

export default function CreatePerfilPage() {
  const navigate = useNavigate();
  const { createPerfil } = usePerfiles();
  const { isAdmin } = usePermissions();

  return (
    <>
      <PageMeta title="Nuevo perfil" description="Crear un perfil de usuario." />
      <FormPageBreadcrumb mode="create" entity="perfil" listLabel="Perfiles" listPath="/perfiles" />

      <div className="max-w-4xl rounded-2xl border border-border bg-surface p-6 shadow-theme-xs">
        <PerfilForm
          initialValues={perfilInitialValues}
          isAdmin={isAdmin}
          submitText="Crear perfil"
          onSubmit={async (values, permisos) => {
            const ok = await createPerfil(values, permisos);
            if (ok) navigate("/perfiles");
            return ok;
          }}
        />
      </div>
    </>
  );
}
