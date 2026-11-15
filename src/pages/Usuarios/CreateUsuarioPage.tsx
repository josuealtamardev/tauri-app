import { useNavigate } from "react-router-dom";

import PageMeta from "../../components/common/PageMeta";
import PageBreadcrumb from "../../components/common/PageBreadCrumb";
import { usePermissions } from "../../hooks/usePermissions";
import { useUsuarios } from "../../hooks/useUsuarios";
import UsuarioForm from "./components/UsuarioForm";
import { buildCreateDto, usuarioInitialValues } from "./utils/usuarioFormConfig";

export default function CreateUsuarioPage() {
  const navigate = useNavigate();
  const { createUsuario } = useUsuarios();
  const { isAdmin } = usePermissions();

  return (
    <>
      <PageMeta title="Nuevo usuario" description="Crear un usuario del sistema." />
      <PageBreadcrumb
        pageTitle="Nuevo usuario"
        links={[{ label: "Inicio", path: "/" }, { label: "Usuarios", path: "/usuarios" }, { label: "Nuevo" }]}
      />

      <div className="max-w-4xl rounded-2xl border border-border bg-surface p-6 shadow-theme-xs">
        <UsuarioForm
          initialValues={usuarioInitialValues}
          isEdit={false}
          isAdmin={isAdmin}
          submitText="Crear usuario"
          onSubmit={async (values) => {
            const ok = await createUsuario(buildCreateDto(values, isAdmin));
            if (ok) navigate("/usuarios");
            return ok;
          }}
        />
      </div>
    </>
  );
}
