import { describe, it, expect } from "vitest";
import { createCrudSlice } from "./crudSlice";

interface Item {
  id: number;
  nombre: string;
}

const slice = createCrudSlice<Item>("prueba");
const { reducer, actions } = slice;

const uno: Item = { id: 1, nombre: "uno" };
const dos: Item = { id: 2, nombre: "dos" };

describe("createCrudSlice", () => {
  it("empieza vacío, sin cargar y sin error", () => {
    expect(reducer(undefined, { type: "@@INIT" })).toEqual({ items: [], loading: false, error: null });
  });

  it("onLoading marca la carga y limpia el error anterior", () => {
    const conError = reducer(undefined, actions.onError("falló"));
    expect(reducer(conError, actions.onLoading())).toMatchObject({ loading: true, error: null });
  });

  it("onSetItems reemplaza la lista y termina la carga", () => {
    const cargando = reducer(undefined, actions.onLoading());
    expect(reducer(cargando, actions.onSetItems([uno, dos]))).toEqual({
      items: [uno, dos],
      loading: false,
      error: null,
    });
  });

  it("onUpsert agrega un registro nuevo", () => {
    const state = reducer(reducer(undefined, actions.onSetItems([uno])), actions.onUpsert(dos));
    expect(state.items).toEqual([uno, dos]);
  });

  it("onUpsert reemplaza un registro existente sin duplicarlo", () => {
    const base = reducer(undefined, actions.onSetItems([uno, dos]));
    const state = reducer(base, actions.onUpsert({ id: 1, nombre: "uno editado" }));

    expect(state.items).toHaveLength(2);
    expect(state.items[0].nombre).toBe("uno editado");
  });

  it("onRemove quita el registro por id", () => {
    const base = reducer(undefined, actions.onSetItems([uno, dos]));
    expect(reducer(base, actions.onRemove(1)).items).toEqual([dos]);
  });

  it("onError guarda el mensaje y termina la carga", () => {
    const cargando = reducer(undefined, actions.onLoading());
    expect(reducer(cargando, actions.onError("sin permiso"))).toMatchObject({ loading: false, error: "sin permiso" });
  });

  it("cada slice tiene su propio nombre de acciones", () => {
    expect(actions.onUpsert.type).toBe("prueba/onUpsert");
    expect(createCrudSlice<Item>("otro").actions.onUpsert.type).toBe("otro/onUpsert");
  });
});
