import { describe, it, expect } from "vitest";
import {
  buildCreateDto,
  buildUpdateDto,
  getUsuarioValidationSchema,
  usuarioInitialValues,
  usuarioToFormValues,
} from "./usuarioFormConfig";
import type { Usuario, UsuarioFormValues } from "../../../types/usuario";

const valores: UsuarioFormValues = {
  usuario: "  NUEVO ",
  name: " Nuevo ",
  apellido_paterno: "Gómez",
  apellido_materno: "",
  email: " nuevo@example.com ",
  password: "Clave123",
  is_activo: true,
  perfil_ids: [2, 3],
};

const usuario: Usuario = {
  id: 5,
  usuario: "CARLOS",
  name: "Carlos",
  apellido_paterno: "Ruiz",
  apellido_materno: null,
  email: "carlos@example.com",
  is_activo: false,
  perfiles: [{ id: 2, nombre: "compras" }],
};

describe("usuarioToFormValues", () => {
  it("convierte el usuario en valores de formulario sin contraseña", () => {
    expect(usuarioToFormValues(usuario)).toEqual({
      usuario: "CARLOS",
      name: "Carlos",
      apellido_paterno: "Ruiz",
      apellido_materno: "",
      email: "carlos@example.com",
      password: "",
      is_activo: false,
      perfil_ids: [2],
    });
  });
});

describe("buildCreateDto", () => {
  it("recorta los textos, omite el apellido materno vacío y envía los perfiles al administrador", () => {
    expect(buildCreateDto(valores, true)).toEqual({
      usuario: "NUEVO",
      name: "Nuevo",
      apellido_paterno: "Gómez",
      email: "nuevo@example.com",
      password: "Clave123",
      is_activo: true,
      perfil_ids: [2, 3],
    });
  });

  it("no envía perfil_ids si quien crea no es administrador", () => {
    expect(buildCreateDto(valores, false)).not.toHaveProperty("perfil_ids");
  });

  it("incluye el apellido materno si se escribió", () => {
    expect(buildCreateDto({ ...valores, apellido_materno: " Ruiz " }, true).apellido_materno).toBe("Ruiz");
  });
});

describe("buildUpdateDto", () => {
  it("no envía la contraseña si se dejó en blanco", () => {
    expect(buildUpdateDto({ ...valores, password: "" }, true)).not.toHaveProperty("password");
    expect(buildUpdateDto(valores, true).password).toBe("Clave123");
  });

  it("envía el apellido materno vacío para permitir borrarlo", () => {
    expect(buildUpdateDto(valores, true).apellido_materno).toBe("");
  });

  it("no envía perfil_ids si quien edita no es administrador", () => {
    expect(buildUpdateDto(valores, false)).not.toHaveProperty("perfil_ids");
    expect(buildUpdateDto(valores, true).perfil_ids).toEqual([2, 3]);
  });
});

describe("getUsuarioValidationSchema", () => {
  const errores = async (isEdit: boolean, values: Partial<UsuarioFormValues>) => {
    try {
      await getUsuarioValidationSchema(isEdit).validate({ ...valores, ...values }, { abortEarly: false });
      return [];
    } catch (e) {
      return (e as { errors: string[] }).errors;
    }
  };

  it("acepta datos válidos", async () => {
    expect(await errores(false, {})).toEqual([]);
  });

  it("exige usuario, nombre, apellido paterno y correo", async () => {
    const e = await errores(false, { usuario: " ", name: "", apellido_paterno: "", email: "" });
    expect(e).toEqual(
      expect.arrayContaining([
        "El usuario es requerido",
        "El nombre es requerido",
        "El apellido paterno es requerido",
        "El correo es requerido",
      ])
    );
  });

  it("valida el formato del correo", async () => {
    expect(await errores(false, { email: "no-es-correo" })).toContain("El correo no es válido");
  });

  it("la contraseña es obligatoria al crear, pero opcional al editar", async () => {
    expect(await errores(false, { password: "" })).toContain("La contraseña es requerida");
    expect(await errores(true, { password: "" })).toEqual([]);
  });

  it("la contraseña tiene mínimo 6 caracteres (al crear y al editar)", async () => {
    expect(await errores(false, { password: "123" })).toContain("Mínimo 6 caracteres");
    expect(await errores(true, { password: "123" })).toContain("Mínimo 6 caracteres");
  });

  it("los valores iniciales son de un usuario activo y sin perfiles", () => {
    expect(usuarioInitialValues).toMatchObject({ is_activo: true, perfil_ids: [], password: "" });
  });
});
