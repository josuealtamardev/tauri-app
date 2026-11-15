import { describe, it, expect } from "vitest";
import { formatFullName } from "./formatters";
import { adminUser } from "../test/utils";

describe("formatFullName", () => {
  it("devuelve cadena vacía sin usuario", () => {
    expect(formatFullName(null)).toBe("");
    expect(formatFullName(undefined)).toBe("");
  });

  it("capitaliza nombre y apellidos", () => {
    expect(formatFullName(adminUser)).toBe("Ana Garcia Lopez");
  });

  it("omite el apellido materno si no existe y normaliza mayúsculas", () => {
    expect(
      formatFullName({ ...adminUser, name: "CARLOS MARIO", apellido_paterno: "RUIZ", apellido_materno: null })
    ).toBe("Carlos Mario Ruiz");
  });
});
