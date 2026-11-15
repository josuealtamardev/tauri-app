import * as Yup from "yup";
import type { Permiso, PermisoFormValues } from "../../../types/permiso";

export const permisoInitialValues: PermisoFormValues = {
  nombre: "",
  descripcion: "",
};

export const permisoToFormValues = (permiso: Permiso): PermisoFormValues => ({
  nombre: permiso.nombre,
  descripcion: permiso.descripcion ?? "",
});

export const permisoValidationSchema = Yup.object({
  nombre: Yup.string().trim().required("El nombre es requerido").max(100, "Máximo 100 caracteres"),
  descripcion: Yup.string().max(255, "Máximo 255 caracteres"),
});
