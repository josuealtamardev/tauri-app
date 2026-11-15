import { describe, it, expect } from "vitest";
import { getAccess, MODULOS } from "./permissions";
import { adminUser, gerenteUser, perfilConPermisos, sinPermisosUser } from "../test/utils";

describe("getAccess", () => {
  it("el administrador puede todo, incluso módulos que no existen", () => {
    const access = getAccess(adminUser);

    expect(access.isAdmin).toBe(true);
    expect(access.can(MODULOS.usuarios, "delete")).toBe(true);
    expect(access.can("modulo-inexistente", "create")).toBe(true);
  });

  it("un perfil solo puede lo que se le asignó", () => {
    const access = getAccess(gerenteUser);

    expect(access.isAdmin).toBe(false);
    expect(access.can(MODULOS.usuarios)).toBe(true); // por defecto, «ver»
    expect(access.can(MODULOS.usuarios, "update")).toBe(true);
    expect(access.can(MODULOS.usuarios, "create")).toBe(false);
    expect(access.can(MODULOS.usuarios, "delete")).toBe(false);
    expect(access.can(MODULOS.perfiles)).toBe(false);
    expect(access.can(MODULOS.permisos)).toBe(false);
  });

  it("con varios perfiles se suman los permisos", () => {
    const user = {
      ...gerenteUser,
      perfiles: [
        perfilConPermisos("lector", { usuarios: { is_read: true } }, 1),
        perfilConPermisos("editor", { usuarios: { is_create: true }, perfiles: { is_read: true } }, 2),
      ],
    };
    const access = getAccess(user);

    expect(access.can(MODULOS.usuarios, "read")).toBe(true);
    expect(access.can(MODULOS.usuarios, "create")).toBe(true);
    expect(access.can(MODULOS.usuarios, "delete")).toBe(false);
    expect(access.can(MODULOS.perfiles, "read")).toBe(true);
  });

  it("no distingue mayúsculas en el nombre del módulo", () => {
    const user = { ...gerenteUser, perfiles: [perfilConPermisos("x", { Usuarios: { is_read: true } })] };
    expect(getAccess(user).can("usuarios")).toBe(true);
  });

  it("el permiso «administrador» sin ninguna acción marcada no cuenta", () => {
    const user = { ...gerenteUser, perfiles: [perfilConPermisos("x", { administrador: {} })] };
    expect(getAccess(user).isAdmin).toBe(false);
  });

  it("sin usuario, sin perfiles o sin permisos no puede nada", () => {
    expect(getAccess(null).can(MODULOS.usuarios)).toBe(false);
    expect(getAccess(undefined).isAdmin).toBe(false);
    expect(getAccess(sinPermisosUser).can(MODULOS.usuarios)).toBe(false);
  });
});
