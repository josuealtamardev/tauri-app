import type { Perfil } from "../../types/perfil";
import { createCrudSlice } from "./crudSlice";

const perfilSlice = createCrudSlice<Perfil>("perfil");

export const perfilActions = perfilSlice.actions;
export default perfilSlice.reducer;
