import { useNavigate } from "react-router-dom";

import PageMeta from "../../components/common/PageMeta";
import PageBreadcrumb from "../../components/common/PageBreadCrumb";
import { usePermisos } from "../../hooks/usePermisos";
import PermisoForm from "./components/PermisoForm";
import { permisoInitialValues } from "./utils/permisoFormConfig";

export default function CreatePermisoPage() {
  const navigate = useNavigate();
  const { createPermiso } = usePermisos();

  return (
    <>
      <PageMeta title="Nuevo permiso" description="Crear un permiso del sistema." />
      <PageBreadcrumb
        pageTitle="Nuevo permiso"
        links={[{ label: "Inicio", path: "/" }, { label: "Permisos", path: "/permisos" }, { label: "Nuevo" }]}
      />

      <div className="max-w-2xl rounded-2xl border border-border bg-surface p-6 shadow-theme-xs">
        <PermisoForm
          initialValues={permisoInitialValues}
          submitText="Crear permiso"
          onSubmit={async (values) => {
            const ok = await createPermiso(values);
            if (ok) navigate("/permisos");
            return ok;
          }}
        />
      </div>
    </>
  );
}
