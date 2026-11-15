import { describe, it, expect, vi, beforeEach } from "vitest";
import { screen } from "@testing-library/react";

import Home from "./Home";
import { axiosClient } from "../../infrastructure/api/AxiosClient";
import { gerenteUser, loggedInState, renderWithProviders } from "../../test/utils";

vi.mock("../../infrastructure/api/AxiosClient", () => ({
  axiosClient: { get: vi.fn(), post: vi.fn(), put: vi.fn(), delete: vi.fn() },
}));
vi.mock("sweetalert2", () => ({ default: { fire: vi.fn() } }));

describe("Home (dashboard)", () => {
  beforeEach(() => {
    vi.mocked(axiosClient.get).mockImplementation(async (url: string) => ({
      data: url === "/usuarios" ? [{ id: 1, is_activo: true }, { id: 2, is_activo: false }] : [{ id: 1 }],
    }));
  });

  it("muestra los totales de los módulos que el usuario puede ver", async () => {
    renderWithProviders(<Home />, { preloadedState: loggedInState() });

    expect(await screen.findByText("Usuarios activos")).toBeInTheDocument();
    expect(await screen.findByText("2")).toBeInTheDocument();
    expect(screen.getByText("Perfiles")).toBeInTheDocument();
    expect(screen.getByText("Permisos")).toBeInTheDocument();
  });

  it("saluda al usuario por su nombre completo y muestra su perfil", () => {
    renderWithProviders(<Home />, { preloadedState: loggedInState() });

    expect(screen.getByRole("heading", { name: "¡Bienvenido, Ana Garcia Lopez!" })).toBeInTheDocument();
    expect(screen.getByText("Perfil: administrador")).toBeInTheDocument();
  });

  it("muestra todos los perfiles del usuario", () => {
    const user = { ...gerenteUser, perfiles: [{ id: 1, nombre: "gerente" }, { id: 2, nombre: "compras" }] };
    renderWithProviders(<Home />, { preloadedState: loggedInState({ user }) });

    expect(screen.getByText("Perfil: gerente, compras")).toBeInTheDocument();
  });
});
