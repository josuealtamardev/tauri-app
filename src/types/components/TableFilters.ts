export type SortDirection = "asc" | "desc";

/** Filtros de una tabla que se guardan en Redux (búsqueda, orden, página y registros por página). */
export interface TableFilters {
  search?: string;
  page?: number;
  limit?: number;
  /** Clave de la columna por la que se ordena (la define cada tabla). */
  sortKey?: string;
  sortDir?: SortDirection;
}

/** Resultado de filtrar, ordenar y paginar una lista en el cliente. */
export interface TablePage<T> {
  /** Filas de la página actual. */
  rows: T[];
  /** Total de registros que cumplen la búsqueda (todas las páginas). */
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}
