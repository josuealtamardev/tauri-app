import * as Yup from "yup";
import type { Usuario, UsuarioCreateDto, UsuarioFormValues, UsuarioUpdateDto } from "../../../types/usuario";

export const usuarioInitialValues: UsuarioFormValues = {
  usuario: "",
  name: "",
  apellido_paterno: "",
  apellido_materno: "",
  email: "",
  password: "",
  is_activo: true,
  perfil_ids: [],
};

export const usuarioToFormValues = (usuario: Usuario): UsuarioFormValues => ({
  usuario: usuario.usuario,
  name: usuario.name,
  apellido_paterno: usuario.apellido_paterno,
  apellido_materno: usuario.apellido_materno ?? "",
  email: usuario.email,
  password: "",
  is_activo: usuario.is_activo,
  perfil_ids: usuario.perfiles.map((perfil) => perfil.id),
});

/** Al crear la contraseña es obligatoria; al editar solo se cambia si se escribe una nueva. */
export const getUsuarioValidationSchema = (isEdit: boolean) =>
  Yup.object({
    usuario: Yup.string().trim().required("El usuario es requerido").max(100, "Máximo 100 caracteres"),
    name: Yup.string().trim().required("El nombre es requerido").max(100, "Máximo 100 caracteres"),
    apellido_paterno: Yup.string().trim().required("El apellido paterno es requerido").max(100, "Máximo 100 caracteres"),
    apellido_materno: Yup.string().max(100, "Máximo 100 caracteres"),
    email: Yup.string().trim().required("El correo es requerido").email("El correo no es válido"),
    password: isEdit
      ? // En edición el campo puede ir vacío (no se cambia); si se escribe, mínimo 6.
        Yup.string().test("min-si-se-escribe", "Mínimo 6 caracteres", (valor) => !valor || valor.length >= 6)
      : Yup.string().required("La contraseña es requerida").min(6, "Mínimo 6 caracteres"),
  });

/** Cuerpo de `POST /usuarios`. Los perfiles solo se envían si quien crea es administrador. */
export const buildCreateDto = (values: UsuarioFormValues, isAdmin: boolean): UsuarioCreateDto => {
  const materno = values.apellido_materno.trim();
  return {
    usuario: values.usuario.trim(),
    name: values.name.trim(),
    apellido_paterno: values.apellido_paterno.trim(),
    ...(materno ? { apellido_materno: materno } : {}),
    email: values.email.trim(),
    password: values.password,
    is_activo: values.is_activo,
    ...(isAdmin ? { perfil_ids: values.perfil_ids } : {}),
  };
};

/** Cuerpo de `PUT /usuarios/{id}`: la contraseña solo va si se escribió una nueva. */
export const buildUpdateDto = (values: UsuarioFormValues, isAdmin: boolean): UsuarioUpdateDto => ({
  usuario: values.usuario.trim(),
  name: values.name.trim(),
  apellido_paterno: values.apellido_paterno.trim(),
  apellido_materno: values.apellido_materno.trim(),
  email: values.email.trim(),
  is_activo: values.is_activo,
  ...(values.password ? { password: values.password } : {}),
  ...(isAdmin ? { perfil_ids: values.perfil_ids } : {}),
});
