import { describe, it, expect } from "vitest";
import { formatFullName } from "./formatters";
import { adminUser } from "../test/utils";

describe("formatFullName", () => {
  it("devuelve cadena vacía sin usuario", () => {
    expect(formatFullName(null)).toBe("");
    expect(formatFullName(undefined)).toBe("");
  });

  it("capitaliza nombre y apellidos", () => {
    expect(formatFullName(adminUser)).toBe("Josue Perez Eulogio");
  });

  it("omite el apellido materno si no existe y normaliza mayúsculas", () => {
    expect(
      formatFullName({ ...adminUser, name: "BRIAN ROBERTO", apellido_paterno: "SALAS", apellido_materno: null })
    ).toBe("Brian Roberto Salas");
  });
});
