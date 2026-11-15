import type { Usuario } from "../../types/usuario";
import { createCrudSlice } from "./crudSlice";

const usuarioSlice = createCrudSlice<Usuario>("usuario");

export const usuarioActions = usuarioSlice.actions;
export default usuarioSlice.reducer;
