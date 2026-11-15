import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faFilePen, faPlus } from "@fortawesome/free-solid-svg-icons";
import { Breadcrumb } from "./Breadcrumb";

interface FormPageBreadcrumbProps {
  /** "create" = página de alta; "edit" = página de edición. */
  mode: "create" | "edit";
  /** Nombre del registro en singular y minúsculas: "usuario" → «Nuevo usuario» / «Editar usuario». */
  entity: string;
  /** Nombre del listado (p. ej. "Usuarios"): aparece en la ruta y en el botón Volver. */
  listLabel: string;
  /** Ruta del listado: a donde vuelve «Volver». */
  listPath: string;
  /** Descripción bajo el título; por defecto un texto según el modo. */
  description?: string;
}

/** Encabezado de las páginas de crear y editar: ruta Inicio › Listado › Nuevo/Editar, icono y botón Volver. */
export default function FormPageBreadcrumb({ mode, entity, listLabel, listPath, description }: FormPageBreadcrumbProps) {
  const isCreate = mode === "create";

  return (
    <Breadcrumb
      title={`${isCreate ? "Nuevo" : "Editar"} ${entity}`}
      description={
        description ??
        (isCreate
          ? `Completa los datos para registrar un ${entity}.`
          : `Modifica los datos del ${entity} y guarda los cambios.`)
      }
      icon={<FontAwesomeIcon icon={isCreate ? faPlus : faFilePen} className="size-5" />}
      routes={[{ name: "Inicio", path: "/" }, { name: listLabel, path: listPath }, { name: isCreate ? "Nuevo" : "Editar" }]}
      backTo={listPath}
      backText={`Volver a ${listLabel.toLowerCase()}`}
    />
  );
}
