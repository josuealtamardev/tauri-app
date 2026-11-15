import { useEffect, useMemo, useState } from "react";
import { Link, useLocation } from "react-router";

import { faChevronDown, faEllipsisH, faGauge, faShieldHalved } from "@fortawesome/free-solid-svg-icons";
import type { IconDefinition } from "@fortawesome/fontawesome-svg-core";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";

import BrandLogo from "../components/common/BrandLogo";
import { useSidebar } from "../context/SidebarContext";
import { usePermissions } from "../hooks/usePermissions";
import { MODULOS } from "../utils/permissions";

type SubItem = {
  name: string;
  path: string;
  /** Módulo (permiso) que hay que poder ver para que aparezca; sin definir = cualquier usuario con sesión. */
  modulo?: string;
};

type NavItem = {
  name: string;
  icon: IconDefinition;
  path?: string;
  modulo?: string;
  subItems?: SubItem[];
};

// Para agregar un módulo: añade un item aquí con el `modulo` (permiso) que lo protege.
// Un grupo con `subItems` solo aparece si el usuario puede ver al menos uno de ellos.
const navItems: NavItem[] = [
  { name: "Inicio", icon: faGauge, path: "/" },
  {
    name: "Seguridad",
    icon: faShieldHalved,
    subItems: [
      { name: "Usuarios", path: "/usuarios", modulo: MODULOS.usuarios },
      { name: "Perfiles", path: "/perfiles", modulo: MODULOS.perfiles },
      { name: "Permisos", path: "/permisos", modulo: MODULOS.permisos },
    ],
  },
];

/** La ruta está activa si es la actual o una de sus subrutas (p. ej. /usuarios/nuevo activa /usuarios). */
const isActivePath = (path: string, pathname: string) =>
  path === "/" ? pathname === "/" : pathname === path || pathname.startsWith(`${path}/`);

const linkClasses = (active: boolean) =>
  `flex items-center gap-3 p-3 rounded-lg transition-all duration-200 ${
    active
      ? "bg-gray-100 dark:bg-gray-800 text-blue-600 dark:text-blue-400 font-medium"
      : "text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800/50"
  }`;

const AppSidebar: React.FC = () => {
  const { can } = usePermissions();
  const { isExpanded, isMobileOpen, isHovered, setIsHovered } = useSidebar();
  const { pathname } = useLocation();

  // Con el menú contraído solo se ven los íconos, hasta que se pasa el mouse por encima.
  const showLabels = isExpanded || isHovered || isMobileOpen;

  // Solo se muestran los módulos que el usuario puede ver (el administrador ve todos).
  const visibleItems = useMemo(
    () =>
      navItems
        .map((item) =>
          item.subItems
            ? { ...item, subItems: item.subItems.filter((sub) => !sub.modulo || can(sub.modulo, "read")) }
            : item
        )
        .filter((item) => (item.subItems ? item.subItems.length > 0 : !item.modulo || can(item.modulo, "read"))),
    [can]
  );

  // Submenú abierto (índice en `visibleItems`); se abre solo cuando la ruta actual está dentro de él.
  const [openSubmenu, setOpenSubmenu] = useState<number | null>(null);
  const activeSubmenu = visibleItems.findIndex((item) => item.subItems?.some((sub) => isActivePath(sub.path, pathname)));

  useEffect(() => {
    if (activeSubmenu !== -1) setOpenSubmenu(activeSubmenu);
  }, [activeSubmenu]);

  return (
    <aside
      className={`fixed mt-16 flex flex-col lg:mt-0 top-0 px-4 left-0 h-screen transition-all duration-300 ease-in-out z-50 border-r
        bg-white dark:bg-gray-900 text-gray-900 dark:text-gray-100 border-gray-200 dark:border-gray-800
        ${showLabels ? "w-[290px]" : "w-[90px]"}
        ${isMobileOpen ? "translate-x-0" : "-translate-x-full"}
        lg:translate-x-0`}
      onMouseEnter={() => !isExpanded && setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Marca */}
      <div className={`py-8 flex ${showLabels ? "justify-start pl-1" : "lg:justify-center"}`}>
        <Link to="/" aria-label="Laboratorio Piedad - Inicio">
          <BrandLogo showName={showLabels} />
        </Link>
      </div>

      {/* Menú de navegación */}
      <nav className="flex flex-col flex-1 mb-6 overflow-y-auto no-scrollbar" aria-label="Menú principal">
        <h2
          className={`mb-4 text-xs font-semibold uppercase flex leading-[20px] text-gray-400 dark:text-gray-500 ${
            showLabels ? "justify-start pl-3" : "lg:justify-center"
          }`}
        >
          {showLabels ? "Menú" : <FontAwesomeIcon icon={faEllipsisH} className="w-4 h-4" />}
        </h2>

        <ul className="flex flex-col gap-2">
          {visibleItems.map((nav, index) => {
            const isOpen = openSubmenu === index;
            const icon = (
              <FontAwesomeIcon
                icon={nav.icon}
                className="w-5 h-5 shrink-0 text-gray-500 dark:text-gray-400"
              />
            );

            return (
              <li key={nav.name}>
                {nav.subItems ? (
                  <>
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      onClick={() => setOpenSubmenu(isOpen ? null : index)}
                      className={`w-full text-left cursor-pointer ${linkClasses(isOpen)}`}
                    >
                      {icon}
                      {showLabels && <span className="text-sm">{nav.name}</span>}
                      {showLabels && (
                        <FontAwesomeIcon
                          icon={faChevronDown}
                          className={`ml-auto w-3 h-3 text-gray-400 transition-transform duration-200 ${
                            isOpen ? "rotate-180" : ""
                          }`}
                        />
                      )}
                    </button>

                    {/* La altura se anima con grid-rows: no hace falta medirla con JavaScript. */}
                    <div
                      className={`grid transition-[grid-template-rows] duration-300 ease-in-out ${
                        isOpen && showLabels ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
                      }`}
                    >
                      <ul className="overflow-hidden mt-1 pl-11 space-y-1 border-l border-gray-100 dark:border-gray-800 ml-5">
                        {nav.subItems.map((sub) => (
                          <li key={sub.path}>
                            <Link
                              to={sub.path}
                              aria-current={isActivePath(sub.path, pathname) ? "page" : undefined}
                              className={`text-sm block py-2 px-3 rounded-md transition-colors ${
                                isActivePath(sub.path, pathname)
                                  ? "text-blue-600 dark:text-blue-400 font-medium bg-gray-50 dark:bg-gray-800/30"
                                  : "text-gray-500 hover:text-gray-900 dark:text-gray-400 dark:hover:text-gray-100"
                              }`}
                            >
                              {sub.name}
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </>
                ) : (
                  nav.path && (
                    <Link
                      to={nav.path}
                      aria-label={nav.name}
                      aria-current={isActivePath(nav.path, pathname) ? "page" : undefined}
                      className={linkClasses(isActivePath(nav.path, pathname))}
                    >
                      {icon}
                      {showLabels && <span className="text-sm">{nav.name}</span>}
                    </Link>
                  )
                )}
              </li>
            );
          })}
        </ul>
      </nav>
    </aside>
  );
};

export default AppSidebar;
