import { Link } from "react-router";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faArrowLeft, faChevronRight, faHouse } from "@fortawesome/free-solid-svg-icons";

interface BreadcrumbRoute {
  name: string;
  path?: string;
}

interface BreadcrumbProps {
  title: string;
  description?: string;
  routes: BreadcrumbRoute[];
  icon?: React.ReactNode;
  /** Si viene, muestra un botón "Volver" que lleva a esta ruta (p. ej. el listado). */
  backTo?: string;
  /** Texto del botón de volver (por defecto "Volver"). */
  backText?: string;
  /** Contenido a la derecha del título (botones de acción de la página). */
  actions?: React.ReactNode;
}

export const Breadcrumb: React.FC<BreadcrumbProps> = ({
  title,
  description,
  routes,
  icon,
  backTo,
  backText = "Volver",
  actions,
}) => {
  return (
    <header className="mb-6 border-b border-border pb-5">
      {/* Ruta de navegación: arriba del título para que se lea primero (en móvil y escritorio) */}
      <nav aria-label="Breadcrumb" className="mb-3">
        <ol className="flex flex-wrap items-center gap-1.5 text-theme-xs font-medium text-muted-foreground">
          {routes.map((route, index) => {
            const isLast = index === routes.length - 1;
            const isHome = index === 0 && route.path === "/";

            return (
              <li key={route.name} className="flex items-center gap-1.5">
                {index > 0 && (
                  <FontAwesomeIcon
                    icon={faChevronRight}
                    className="size-2 text-gray-300 dark:text-gray-600"
                    aria-hidden
                  />
                )}

                {isLast || !route.path ? (
                  <span aria-current={isLast ? "page" : undefined} className="font-semibold text-foreground">
                    {route.name}
                  </span>
                ) : (
                  <Link
                    to={route.path}
                    className="inline-flex items-center gap-1.5 rounded-md transition-colors hover:text-primary focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-brand-500/30"
                  >
                    {isHome && <FontAwesomeIcon icon={faHouse} className="size-3" aria-hidden />}
                    {route.name}
                  </Link>
                )}
              </li>
            );
          })}
        </ol>
      </nav>

      <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
        {/* Icono + título y descripción */}
        <div className="flex min-w-0 items-start gap-3.5">
          {icon && (
            <div className="mt-0.5 flex size-11 shrink-0 items-center justify-center rounded-xl bg-primary-soft text-primary">
              {icon}
            </div>
          )}
          <div className="min-w-0">
            <h2 className="font-heading text-xl font-semibold leading-tight tracking-tight text-foreground">
              {title}
            </h2>
            {description && (
              <p className="mt-1 max-w-xl text-control text-muted-foreground">{description}</p>
            )}
          </div>
        </div>

        {/* Acciones de la página */}
        {(backTo || actions) && (
          <div className="flex shrink-0 flex-wrap items-center gap-2">
            {actions}
            {backTo && (
              <Link
                to={backTo}
                className="inline-flex h-control items-center gap-2 rounded-lg bg-surface px-4 text-control font-medium text-gray-700 ring-1 ring-inset ring-gray-300 transition-colors hover:bg-gray-50 focus-visible:outline-hidden focus-visible:ring-3 focus-visible:ring-brand-500/30 dark:bg-gray-800 dark:text-gray-300 dark:ring-gray-700 dark:hover:bg-white/[0.03]"
              >
                <FontAwesomeIcon icon={faArrowLeft} className="size-3" />
                {backText}
              </Link>
            )}
          </div>
        )}
      </div>
    </header>
  );
};
