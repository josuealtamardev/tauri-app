import { createSlice } from "@reduxjs/toolkit";
import type { PayloadAction } from "@reduxjs/toolkit";

/** Estado común de un catálogo: la lista, si está cargando y el último error. */
export interface CrudState<T> {
  items: T[];
  loading: boolean;
  error: string | null;
}

/** Crea un slice de lista (cargar, agregar/actualizar, quitar) para un módulo con `id` numérico. */
export const createCrudSlice = <T extends { id: number }>(name: string) => {
  const initialState: CrudState<T> = { items: [], loading: false, error: null };

  return createSlice({
    name,
    initialState,
    reducers: {
      onLoading: (state) => {
        state.loading = true;
        state.error = null;
      },
      onSetItems: (state, { payload }: PayloadAction<T[]>) => {
        state.items = payload as typeof state.items;
        state.loading = false;
        state.error = null;
      },
      /** Inserta el registro, o lo reemplaza si ya existe uno con el mismo id. */
      onUpsert: (state, { payload }: PayloadAction<T>) => {
        const index = state.items.findIndex((item) => item.id === payload.id);
        if (index >= 0) {
          state.items[index] = payload as (typeof state.items)[number];
        } else {
          state.items.push(payload as (typeof state.items)[number]);
        }
      },
      onRemove: (state, { payload }: PayloadAction<number>) => {
        state.items = state.items.filter((item) => item.id !== payload);
      },
      onError: (state, { payload }: PayloadAction<string>) => {
        state.error = payload;
        state.loading = false;
      },
    },
  });
};
