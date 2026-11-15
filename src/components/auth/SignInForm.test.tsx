import { describe, it, expect, vi, beforeEach } from "vitest";
import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import SignInForm from "./SignInForm";
import { renderWithProviders } from "../../test/utils";

const startLogin = vi.fn();
vi.mock("../../hooks/useAuth", () => ({
  useAuth: () => ({ startLogin }),
}));

const usuario = () => screen.getByPlaceholderText("Usuario o correo electrónico");
const clave = () => screen.getByPlaceholderText("Escribe tu contraseña");
const boton = () => screen.getByRole("button", { name: /iniciar sesión|iniciando/i });

describe("SignInForm", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    startLogin.mockResolvedValue(undefined);
  });

  it("muestra los campos y el botón", () => {
    renderWithProviders(<SignInForm />);

    expect(screen.getByRole("heading", { name: "Iniciar Sesión" })).toBeInTheDocument();
    expect(usuario()).toBeInTheDocument();
    expect(clave()).toHaveAttribute("type", "password");
    expect(boton()).toBeEnabled();
  });

  it("envía el usuario y la contraseña escritos", async () => {
    const user = userEvent.setup();
    renderWithProviders(<SignInForm />);

    await user.type(usuario(), "JOSUE");
    await user.type(clave(), "secreto");
    await user.click(boton());

    expect(startLogin).toHaveBeenCalledWith({ email: "JOSUE", password: "secreto" });
  });

  it("permite mostrar y ocultar la contraseña", async () => {
    const user = userEvent.setup();
    renderWithProviders(<SignInForm />);

    await user.click(screen.getByTestId("password-toggle"));
    expect(clave()).toHaveAttribute("type", "text");

    await user.click(screen.getByTestId("password-toggle"));
    expect(clave()).toHaveAttribute("type", "password");
  });

  it("deshabilita el botón mientras inicia sesión", async () => {
    let terminar!: () => void;
    startLogin.mockImplementation(() => new Promise<void>((resolve) => (terminar = resolve)));
    const user = userEvent.setup();
    renderWithProviders(<SignInForm />);

    await user.type(usuario(), "JOSUE");
    await user.type(clave(), "x");
    await user.click(boton());

    expect(screen.getByRole("button", { name: /iniciando sesión/i })).toBeDisabled();

    terminar();
    await waitFor(() => expect(boton()).toBeEnabled());
  });
});
