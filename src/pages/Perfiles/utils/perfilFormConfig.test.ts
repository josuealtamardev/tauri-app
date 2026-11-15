import { describe, it, expect } from "vitest";
import { hasFlag, perfilToFormValues, perfilValidationSchema, setPermisoFlag } from "./perfilFormConfig";
import type { PerfilPermiso } from "../../../types/perfil";

const usuarios = { id: 4, nombre: "usuarios" };
const perfiles = { id: 3, nombre: "perfiles" };

describe("setPermisoFlag", () => {
  it("agrega el módulo con solo la acción marcada", () => {
    const lista = setPermisoFlag([], usuarios, "is_read", true);

    expect(lista).toEqual([
      {
        permiso_id: 4,
        permiso_nombre: "usuarios",
        is_read: true,
        is_create: false,
        is_update: false,
        is_delete: false,
      },
    ]);
  });

  it("acumula acciones sobre el mismo módulo sin duplicarlo", () => {
    let lista = setPermisoFlag([], usuarios, "is_read", true);
    lista = setPermisoFlag(lista, usuarios, "is_update", true);

    expect(lista).toHaveLength(1);
    expect(hasFlag(lista, 4, "is_read")).toBe(true);
    expect(hasFlag(lista, 4, "is_update")).toBe(true);
    expect(hasFlag(lista, 4, "is_delete")).toBe(false);
  });

  it("quita el módulo cuando se desmarca su última acción", () => {
    let lista = setPermisoFlag([], usuarios, "is_read", true);
    lista = setPermisoFlag(lista, usuarios, "is_read", false);

    expect(lista).toEqual([]);
  });

  it("no modifica la lista original y la devuelve ordenada por id", () => {
    const original: PerfilPermiso[] = [];
    const a = setPermisoFlag(original, usuarios, "is_read", true);
    const b = setPermisoFlag(a, perfiles, "is_read", true);

    expect(original).toEqual([]);
    expect(a).toHaveLength(1);
    expect(b.map((p) => p.permiso_id)).toEqual([3, 4]);
  });

  it("hasFlag devuelve false para un módulo que no está en la lista", () => {
    expect(hasFlag([], 99, "is_read")).toBe(false);
  });
});

describe("perfil: formulario", () => {
  it("convierte la descripción nula en texto vacío", () => {
    expect(perfilToFormValues({ id: 1, nombre: "gerente", descripcion: null })).toEqual({
      nombre: "gerente",
      descripcion: "",
    });
  });

  it("exige un nombre", async () => {
    await expect(perfilValidationSchema.validate({ nombre: "  ", descripcion: "" })).rejects.toThrow(
      "El nombre es requerido"
    );
    await expect(perfilValidationSchema.validate({ nombre: "gerente", descripcion: "" })).resolves.toBeTruthy();
  });
});
