import { describe, it, expect, vi } from "vitest";
import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import UserDropdown from "./UserDropdown";
import { adminUser, loggedInState, renderWithProviders } from "../../test/utils";

const mockNavigate = vi.fn();
vi.mock("react-router-dom", async (importOriginal) => ({
  ...(await importOriginal<typeof import("react-router-dom")>()),
  useNavigate: () => mockNavigate,
}));

describe("UserDropdown", () => {
  it("muestra el nombre completo del usuario, no solo el nombre de pila", () => {
    renderWithProviders(<UserDropdown />, { preloadedState: loggedInState() });

    expect(screen.getByRole("button", { name: /ana garcia lopez/i })).toBeInTheDocument();
    expect(screen.queryByText(/^ana$/i)).not.toBeInTheDocument();
  });

  it("omite el apellido materno cuando no existe", () => {
    const user = { ...adminUser, name: "Carlos Mario", apellido_paterno: "Ruiz", apellido_materno: null };
    renderWithProviders(<UserDropdown />, { preloadedState: loggedInState({ user }) });

    expect(screen.getByRole("button", { name: "Carlos Mario Ruiz" })).toBeInTheDocument();
  });

  it("al abrirlo muestra el correo y la opción de cerrar sesión", async () => {
    const user = userEvent.setup();
    renderWithProviders(<UserDropdown />, { preloadedState: loggedInState() });

    expect(screen.queryByText("ana@example.com")).not.toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /ana garcia lopez/i }));

    expect(screen.getByText("ana@example.com")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /cerrar sesión/i })).toBeInTheDocument();
  });

  it("cerrar sesión borra el token, limpia el estado y vuelve al login", async () => {
    localStorage.setItem("access_token", "abc");
    const user = userEvent.setup();
    const { store } = renderWithProviders(<UserDropdown />, { preloadedState: loggedInState() });

    await user.click(screen.getByRole("button", { name: /ana garcia lopez/i }));
    await user.click(screen.getByRole("button", { name: /cerrar sesión/i }));

    expect(localStorage.getItem("access_token")).toBeNull();
    expect(store.getState().auth).toMatchObject({ isLoggedIn: false, user: null });
    expect(mockNavigate).toHaveBeenCalledWith("/signin");
  });
});
