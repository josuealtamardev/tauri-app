import type { Permiso } from "../../types/permiso";
import { createCrudSlice } from "./crudSlice";

const permisoSlice = createCrudSlice<Permiso>("permiso");

export const permisoActions = permisoSlice.actions;
export default permisoSlice.reducer;
