import type { ReactNode } from "react";
import { Breadcrumb } from "./Breadcrumb";

interface BreadcrumbLink {
  label: string;
  path?: string;
}

interface PageBreadcrumbProps {
  pageTitle: string;
  description?: string;
  links: BreadcrumbLink[];
  /** Icono junto al título (p. ej. `<FontAwesomeIcon icon={faUsers} />`). */
  icon?: ReactNode;
  /** Botones de acción de la página, a la derecha del título. */
  actions?: ReactNode;
}

/**
 * Encabezado de las páginas de listado: ruta de navegación, título, descripción y acciones.
 * Para crear y editar usa `FormPageBreadcrumb`.
 */
export default function PageBreadcrumb({ pageTitle, description, links, icon, actions }: PageBreadcrumbProps) {
  return (
    <Breadcrumb
      title={pageTitle}
      description={description}
      icon={icon}
      actions={actions}
      routes={links.map(({ label, path }) => ({ name: label, path }))}
    />
  );
}
