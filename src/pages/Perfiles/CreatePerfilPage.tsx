import { useNavigate } from "react-router-dom";

import PageMeta from "../../components/common/PageMeta";
import PageBreadcrumb from "../../components/common/PageBreadCrumb";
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
      <PageBreadcrumb
        pageTitle="Nuevo perfil"
        links={[{ label: "Inicio", path: "/" }, { label: "Perfiles", path: "/perfiles" }, { label: "Nuevo" }]}
      />

      <div className="max-w-4xl rounded-xl border border-gray-200 bg-white p-6 dark:border-white/[0.05] dark:bg-white/[0.03]">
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
