/* eslint-disable @typescript-eslint/no-explicit-any */
import { Link } from "react-router-dom";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import type { IconDefinition } from "@fortawesome/fontawesome-svg-core";
import {
  faChevronLeft,
  faChevronRight,
  faInbox,
  faMagnifyingGlass,
  faPlus,
  faSort,
  faSortDown,
  faSortUp,
  faXmark,
} from "@fortawesome/free-solid-svg-icons";
import { useAutoAnimate } from "@formkit/auto-animate/react";

import Input from "../form/input/InputField";
import Button from "../ui/button/Button";

export interface Column<T> {
  header: string;
  key: keyof T | string;
  render?: (item: T) => React.ReactNode;
  /** Icono que acompaña al encabezado. */
  icon?: IconDefinition;
  /** Oculta la columna en pantallas menores a este breakpoint (para que la tabla quepa en móvil). */
  hideBelow?: "sm" | "md" | "lg";
  /** Si viene, la columna es ordenable y esta es la clave que se envía a `onSortChange`. */
  sortKey?: string;
}

type SortDir = "asc" | "desc";

interface GenericTableProps<T> {
  columns: Column<T>[];
  data: T[];
  rowKey: keyof T;
  title?: string;
  /** Icono junto al título de la tabla. */
  titleIcon?: IconDefinition;
  createRoute?: string;
  createText?: string;
  totalResults?: number;
  onNextPage?: () => void;
  onPrevPage?: () => void;
  disableNext?: boolean;
  disablePrev?: boolean;
  searchValue?: string;
  onSearchChange?: (value: string) => void;
  onSearchSubmit?: (e: React.FormEvent) => void;
  filtersContent?: React.ReactNode;
  limitValue?: number;
  onLimitChange?: (limit: number) => void;
  /** Texto del buscador (por defecto "Buscar..."). */
  searchPlaceholder?: string;
  /** Página actual y total de páginas: se muestran en el pie si vienen. */
  page?: number;
  totalPages?: number;
  /** Orden actual y callback al pulsar un encabezado ordenable (`Column.sortKey`). */
  sortKey?: string;
  sortDir?: SortDir;
  onSortChange?: (key: string) => void;
  /** Muestra filas "esqueleto" en lugar de los datos (la tabla y el buscador no se desmontan). */
  isLoading?: boolean;
  /** Mensaje e icono cuando no hay filas. */
  emptyText?: string;
  emptyIcon?: IconDefinition;
}

const SKELETON_ROWS = 5;

// Clases completas (no dinámicas) para que Tailwind las detecte.
const HIDE_BELOW = {
  sm: "hidden sm:table-cell",
  md: "hidden md:table-cell",
  lg: "hidden lg:table-cell",
} as const;

const hideClass = (col: { hideBelow?: "sm" | "md" | "lg" }) => (col.hideBelow ? HIDE_BELOW[col.hideBelow] : "");

export default function ReusableTable<T extends { id: number | string }>({
  columns,
  data,
  rowKey,
  title,
  titleIcon,
  createRoute,
  createText = "Agregar",
  totalResults = 0,
  onNextPage,
  onPrevPage,
  disableNext,
  disablePrev,
  searchValue,
  onSearchChange,
  onSearchSubmit,
  filtersContent,
  limitValue = 10,
  onLimitChange,
  searchPlaceholder = "Buscar...",
  page,
  totalPages,
  sortKey,
  sortDir,
  onSortChange,
  isLoading = false,
  emptyText = "Sin registros disponibles",
  emptyIcon = faInbox,
}: GenericTableProps<T>) {
  // Anima altas, bajas y reordenamientos de filas (búsqueda, orden, paginación, borrado).
  const [bodyRef] = useAutoAnimate<HTMLTableSectionElement>({ duration: 180 });

  const handleClearSearch = () => {
    if (onSearchChange) {
      onSearchChange("");
      setTimeout(() => {
        const fakeEvent = { preventDefault: () => {} } as React.FormEvent;
        onSearchSubmit?.(fakeEvent);
      }, 0);
    }
  };

  const hasToolbar = onSearchChange || filtersContent || onLimitChange;
  const isSearching = Boolean(searchValue);

  // "Mostrando 11–20 de 25": solo si conocemos la página y el tamaño.
  const showingRange =
    page !== undefined && totalResults > 0
      ? { from: (page - 1) * limitValue + 1, to: Math.min(page * limitValue, totalResults) }
      : null;

  return (
    <div className="overflow-hidden rounded-2xl border border-border bg-surface shadow-theme-xs">
      {/* Cabecera: título + acción principal */}
      {(title || createRoute) && (
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-5 py-4">
          {title && (
            <h3 className="flex items-center gap-2.5 font-heading text-base font-semibold text-foreground">
              {titleIcon && (
                <span className="flex size-8 items-center justify-center rounded-lg bg-primary-soft text-primary">
                  <FontAwesomeIcon icon={titleIcon} className="size-3.5" />
                </span>
              )}
              {title}
            </h3>
          )}
          {createRoute && (
            <Link
              to={createRoute}
              className="inline-flex h-control items-center gap-2 rounded-lg bg-primary px-4 text-control font-medium text-primary-foreground shadow-theme-xs transition-colors hover:bg-primary-hover focus-visible:outline-hidden focus-visible:ring-3 focus-visible:ring-brand-500/30"
            >
              <FontAwesomeIcon icon={faPlus} className="size-3" />
              {createText}
            </Link>
          )}
        </div>
      )}

      {/* Barra de herramientas: búsqueda, filtros y cantidad por página */}
      {hasToolbar && (
        <div className="flex flex-col gap-3 border-b border-border bg-gray-50/60 px-5 py-3 dark:bg-white/[0.02] md:flex-row md:items-center md:justify-between">
          {onSearchChange && (
            <div className="relative w-full md:max-w-sm">
              <form onSubmit={onSearchSubmit} role="search">
                <Input
                  type="text"
                  autoComplete="off"
                  placeholder={searchPlaceholder}
                  value={searchValue}
                  onChange={(e) => onSearchChange?.(e.target.value)}
                  className="!pl-9 !pr-9"
                />
                <FontAwesomeIcon
                  icon={faMagnifyingGlass}
                  className="pointer-events-none absolute left-3 top-1/2 z-10 size-3.5 -translate-y-1/2 text-gray-400"
                />
              </form>

              {isSearching && (
                <button
                  type="button"
                  onClick={handleClearSearch}
                  aria-label="Limpiar búsqueda"
                  title="Limpiar búsqueda"
                  className="absolute right-2 top-1/2 z-10 flex size-6 -translate-y-1/2 items-center justify-center rounded-md text-gray-400 transition-colors hover:bg-gray-100 hover:text-gray-600 dark:hover:bg-white/5 dark:hover:text-white"
                >
                  <FontAwesomeIcon icon={faXmark} className="size-3.5" />
                </button>
              )}
            </div>
          )}

          <div className="flex flex-wrap items-center gap-3">
            {filtersContent}

            {onLimitChange && (
              <label className="flex items-center gap-2 text-control text-muted-foreground">
                <span>Mostrar</span>
                <select
                  value={limitValue}
                  onChange={(e) => onLimitChange(Number(e.target.value))}
                  className="h-control rounded-lg border border-gray-300 bg-surface px-3 text-control text-gray-700 outline-hidden focus:border-brand-300 focus:ring-3 focus:ring-brand-500/20 dark:border-gray-700 dark:bg-gray-900 dark:text-white/90"
                >
                  <option value={10}>10</option>
                  <option value={50}>50</option>
                  <option value={100}>100</option>
                </select>
              </label>
            )}
          </div>
        </div>
      )}

      {/* Tabla */}
      <div className="max-w-full overflow-x-auto">
        <table className="w-full text-control">
          <thead>
            <tr className="border-b border-border bg-gray-50/60 dark:bg-white/[0.02]">
              {columns.map((col, index) => {
                const sortable = Boolean(col.sortKey && onSortChange);
                const active = sortable && sortKey === col.sortKey;
                const label = (
                  <>
                    {col.icon && <FontAwesomeIcon icon={col.icon} className="size-3 text-gray-400" />}
                    {col.header}
                  </>
                );

                return (
                  <th
                    key={index}
                    scope="col"
                    aria-sort={
                      active ? (sortDir === "desc" ? "descending" : "ascending") : sortable ? "none" : undefined
                    }
                    className={`px-4 py-3 text-start text-theme-xs font-medium uppercase tracking-wider text-muted-foreground sm:px-5 ${hideClass(col)}`}
                  >
                    {sortable ? (
                      <button
                        type="button"
                        onClick={() => onSortChange?.(col.sortKey as string)}
                        title={`Ordenar por ${col.header.toLowerCase()}`}
                        className={`-mx-2 inline-flex items-center gap-1.5 rounded-md px-2 py-1 uppercase tracking-wider transition-colors hover:bg-gray-100 hover:text-foreground focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-brand-500/30 dark:hover:bg-white/5 ${
                          active ? "text-foreground" : ""
                        }`}
                      >
                        {label}
                        <FontAwesomeIcon
                          icon={active ? (sortDir === "desc" ? faSortDown : faSortUp) : faSort}
                          className={`size-3 ${active ? "text-primary" : "text-gray-300 dark:text-gray-600"}`}
                        />
                      </button>
                    ) : (
                      <span className="inline-flex items-center gap-1.5">{label}</span>
                    )}
                  </th>
                );
              })}
            </tr>
          </thead>

          <tbody ref={bodyRef} className="divide-y divide-border">
            {isLoading ? (
              Array.from({ length: SKELETON_ROWS }).map((_, i) => (
                <tr key={`sk-${i}`}>
                  {columns.map((_, c) => (
                    <td key={c} className={`px-4 py-4 sm:px-5 ${hideClass(columns[c])}`}>
                      <div
                        className="h-4 animate-pulse rounded-md bg-gray-100 dark:bg-white/5"
                        style={{ width: `${55 + ((i * 7 + c * 13) % 40)}%` }}
                      />
                    </td>
                  ))}
                </tr>
              ))
            ) : data.length === 0 ? (
              <tr>
                <td colSpan={columns.length} className="px-5 py-14 text-center">
                  <div className="flex flex-col items-center justify-center gap-2 text-muted-foreground">
                    <span className="flex size-12 items-center justify-center rounded-full bg-gray-100 text-gray-400 dark:bg-white/5">
                      <FontAwesomeIcon icon={isSearching ? faMagnifyingGlass : emptyIcon} className="size-5" />
                    </span>
                    <span className="font-medium text-foreground">
                      {isSearching ? "Sin resultados" : emptyText}
                    </span>
                    {isSearching && (
                      <span className="text-theme-xs">Prueba con otro término de búsqueda.</span>
                    )}
                  </div>
                </td>
              </tr>
            ) : (
              data.map((item) => (
                <tr
                  key={String(item[rowKey])}
                  className="transition-colors hover:bg-gray-50 dark:hover:bg-white/[0.03]"
                >
                  {columns.map((col, index) => (
                    <td key={index} className={`px-4 py-3.5 text-start text-foreground sm:px-5 ${hideClass(columns[index])}`}>
                      {col.render ? col.render(item) : (item as any)[col.key]}
                    </td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Pie: conteo y paginación */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border px-5 py-3 text-control text-muted-foreground">
        <div>
          {isLoading ? (
            "Cargando…"
          ) : showingRange ? (
            <>
              Mostrando{" "}
              <span className="font-medium text-foreground">
                {showingRange.from}–{showingRange.to}
              </span>{" "}
              de <span className="font-medium text-foreground">{totalResults}</span>
            </>
          ) : (
            <>
              <span className="font-medium text-foreground">{totalResults}</span>{" "}
              {totalResults === 1 ? "resultado" : "resultados"}
            </>
          )}
        </div>

        {(onNextPage || onPrevPage) && (
          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={onPrevPage}
              disabled={isLoading || disablePrev || data.length === 0}
              startIcon={<FontAwesomeIcon icon={faChevronLeft} className="size-3" />}
            >
              <span className="hidden sm:inline">Anterior</span>
            </Button>

            {page !== undefined && totalPages !== undefined && (
              <span className="min-w-20 text-center text-theme-xs">
                Página <span className="font-medium text-foreground">{page}</span> de {totalPages}
              </span>
            )}

            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={onNextPage}
              disabled={isLoading || disableNext || data.length === 0}
              endIcon={<FontAwesomeIcon icon={faChevronRight} className="size-3" />}
            >
              <span className="hidden sm:inline">Siguiente</span>
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
