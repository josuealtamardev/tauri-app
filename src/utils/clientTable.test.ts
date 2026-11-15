import { describe, it, expect } from "vitest";
import { nextSort, paginateClientSide } from "./clientTable";

interface Fila {
  id: number;
  nombre: string;
}

const filas: Fila[] = [
  { id: 1, nombre: "José" },
  { id: 2, nombre: "Ana" },
  { id: 3, nombre: "Beatriz" },
];
const text = (f: Fila) => f.nombre;
const sortValue = (f: Fila, key: string) => (f as unknown as Record<string, string | number>)[key];

describe("paginateClientSide", () => {
  it("busca sin distinguir mayúsculas ni acentos", () => {
    expect(paginateClientSide(filas, { search: "jose" }, text).rows).toEqual([filas[0]]);
    expect(paginateClientSide(filas, { search: "ANA" }, text).total).toBe(1);
  });

  it("sin coincidencias devuelve una página vacía", () => {
    const r = paginateClientSide(filas, { search: "zzz" }, text);
    expect(r.rows).toEqual([]);
    expect(r.totalPages).toBe(1);
  });

  it("ordena ascendente y descendente sin mutar la lista original", () => {
    const asc = paginateClientSide(filas, { sortKey: "nombre", sortDir: "asc" }, text, sortValue);
    expect(asc.rows.map((f) => f.nombre)).toEqual(["Ana", "Beatriz", "José"]);
    const desc = paginateClientSide(filas, { sortKey: "nombre", sortDir: "desc" }, text, sortValue);
    expect(desc.rows.map((f) => f.nombre)).toEqual(["José", "Beatriz", "Ana"]);
    expect(filas[0].nombre).toBe("José");
  });

  it("pagina y ajusta la página si se pasa del final", () => {
    const r = paginateClientSide(filas, { page: 9, limit: 2 }, text);
    expect(r.page).toBe(2);
    expect(r.totalPages).toBe(2);
    expect(r.rows).toEqual([filas[2]]);
  });
});

describe("nextSort", () => {
  it("alterna sin orden → asc → desc → sin orden", () => {
    const a = nextSort({}, "nombre");
    expect(a).toMatchObject({ sortKey: "nombre", sortDir: "asc", page: 1 });
    const b = nextSort(a, "nombre");
    expect(b.sortDir).toBe("desc");
    expect(nextSort(b, "nombre").sortKey).toBeUndefined();
  });
});
