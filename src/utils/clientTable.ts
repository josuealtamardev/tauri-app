import type { SortDirection, TableFilters, TablePage } from "../types/components";

type SortValue = string | number | boolean | null | undefined;

/** Minúsculas y sin acentos: «jose» encuentra «José». */
const normalize = (text: string): string =>
  text.normalize("NFD").replace(/[0300-036f]/g, "").toLowerCase();

const collator = new Intl.Collator("es", { numeric: true, sensitivity: "base" });

const compare = (a: SortValue, b: SortValue): number => {
  // Los vacíos siempre al final, sin importar la dirección.
  const aEmpty = a === null || a === undefined || a === "";
  const bEmpty = b === null || b === undefined || b === "";
  if (aEmpty || bEmpty) return aEmpty === bEmpty ? 0 : aEmpty ? 1 : -1;

  if (typeof a === "number" && typeof b === "number") return a - b;
  if (typeof a === "boolean" && typeof b === "boolean") return Number(a) - Number(b);
  return collator.compare(String(a), String(b));
};

/**
 * Filtra por texto, ordena y pagina una lista en el cliente.
 * La API de este sistema devuelve las listas completas, así que todo se hace aquí.
 *
 * - `searchText` devuelve el texto en el que se busca.
 * - `sortValue(item, key)` devuelve el valor por el que se ordena la columna `key`.
 */
export const paginateClientSide = <T>(
  items: T[],
  filtros: TableFilters,
  searchText: (item: T) => string,
  sortValue?: (item: T, key: string) => SortValue
): TablePage<T> => {
  const limit = filtros.limit && filtros.limit > 0 ? filtros.limit : 10;
  const query = normalize((filtros.search ?? "").trim());

  let result = query
    ? items.filter((item) => normalize(searchText(item)).includes(query))
    : items;

  if (filtros.sortKey && sortValue) {
    const key = filtros.sortKey;
    const dir = filtros.sortDir === "desc" ? -1 : 1;
    // slice(): no se muta la lista original (vive en Redux). El sort nativo es estable.
    result = result.slice().sort((a, b) => {
      const av = sortValue(a, key);
      const bv = sortValue(b, key);
      const aEmpty = av === null || av === undefined || av === "";
      const bEmpty = bv === null || bv === undefined || bv === "";
      // Los vacíos van al final en ambas direcciones.
      if (aEmpty || bEmpty) return compare(av, bv);
      return compare(av, bv) * dir;
    });
  }

  const totalPages = Math.max(1, Math.ceil(result.length / limit));
  // Si la lista se encoge (p. ej. al borrar o buscar), la página se ajusta sola.
  const page = Math.min(Math.max(filtros.page ?? 1, 1), totalPages);

  return {
    rows: result.slice((page - 1) * limit, page * limit),
    total: result.length,
    page,
    limit,
    totalPages,
  };
};

/**
 * Siguiente estado de orden al pulsar el encabezado de `key`:
 * sin orden → ascendente → descendente → sin orden. Siempre vuelve a la página 1.
 */
export const nextSort = (
  actual: Pick<TableFilters, "sortKey" | "sortDir">,
  key: string
): Pick<TableFilters, "sortKey" | "sortDir" | "page"> => {
  if (actual.sortKey !== key) return { sortKey: key, sortDir: "asc", page: 1 };
  const dir: SortDirection | undefined = actual.sortDir;
  if (dir === "asc") return { sortKey: key, sortDir: "desc", page: 1 };
  return { sortKey: undefined, sortDir: undefined, page: 1 };
};
