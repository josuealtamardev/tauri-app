import { useCallback, useMemo, useState } from "react";
import type { FormEvent } from "react";
import type { TableFilters } from "../types/components";
import { nextSort, paginateClientSide } from "../utils/clientTable";

type SortValue = string | number | boolean | null | undefined;

/**
 * Búsqueda, orden y paginación en el cliente para `ReusableTable`.
 * La API devuelve las listas completas, así que no hace falta pedir nada al servidor al buscar.
 *
 *   const table = useClientTable(usuarios, (u) => `${u.usuario} ${u.email}`, (u, key) => ...);
 *   <ReusableTable columns={columns} rowKey="id" {...table.tableProps} />
 */
export function useClientTable<T>(
  items: T[],
  searchText: (item: T) => string,
  sortValue?: (item: T, key: string) => SortValue,
  initialLimit = 10
) {
  const [filtros, setFiltros] = useState<TableFilters>({ search: "", page: 1, limit: initialLimit });

  const result = useMemo(
    () => paginateClientSide(items, filtros, searchText, sortValue),
    // searchText y sortValue son funciones estables definidas por quien llama; basta con los datos y filtros.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [items, filtros]
  );

  const setSearch = useCallback((search: string) => setFiltros((f) => ({ ...f, search, page: 1 })), []);
  const setLimit = useCallback((limit: number) => setFiltros((f) => ({ ...f, limit, page: 1 })), []);
  const onSortChange = useCallback((key: string) => setFiltros((f) => ({ ...f, ...nextSort(f, key) })), []);
  const goTo = (page: number) => setFiltros((f) => ({ ...f, page }));

  return {
    rows: result.rows,
    total: result.total,
    /** Props listas para esparcir en `ReusableTable`. */
    tableProps: {
      data: result.rows,
      totalResults: result.total,
      searchValue: filtros.search ?? "",
      onSearchChange: setSearch,
      // La búsqueda es instantánea: Enter no debe recargar la página.
      onSearchSubmit: (e: FormEvent) => e.preventDefault(),
      limitValue: result.limit,
      onLimitChange: setLimit,
      page: result.page,
      totalPages: result.totalPages,
      onPrevPage: () => goTo(result.page - 1),
      onNextPage: () => goTo(result.page + 1),
      disablePrev: result.page <= 1,
      disableNext: result.page >= result.totalPages,
      sortKey: filtros.sortKey,
      sortDir: filtros.sortDir,
      onSortChange,
    },
  };
}
