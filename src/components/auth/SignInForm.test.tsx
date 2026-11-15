import { describe, it, expect, vi, beforeEach } from "vitest";
import { fireEvent, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import SignInForm from "./SignInForm";
import { renderWithProviders } from "../../test/utils";

const startLogin = vi.fn();
const clearError = vi.fn();
let error: string | null = null;

vi.mock("../../hooks/useAuth", () => ({
  useAuth: () => ({ startLogin, clearError, error }),
}));

const usuario = () => screen.getByLabelText(/usuario o correo/i);
const clave = () => screen.getByLabelText(/^contraseña/i);
const boton = () => screen.getByRole("button", { name: /iniciar sesión|iniciando/i });

describe("SignInForm", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    error = null;
    startLogin.mockResolvedValue(undefined);
  });

  it("muestra los campos y el botón deshabilitado mientras estén vacíos", () => {
    renderWithProviders(<SignInForm />);

    expect(screen.getByRole("heading", { name: "Bienvenido de nuevo" })).toBeInTheDocument();
    expect(usuario()).toHaveFocus();
    expect(usuario()).toHaveAttribute("autocomplete", "username");
    expect(clave()).toHaveAttribute("type", "password");
    expect(clave()).toHaveAttribute("autocomplete", "current-password");
    expect(boton()).toBeDisabled();
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });

  it("habilita el botón solo cuando hay usuario y contraseña", async () => {
    const user = userEvent.setup();
    renderWithProviders(<SignInForm />);

    await user.type(usuario(), "ADMIN");
    expect(boton()).toBeDisabled();

    await user.type(clave(), "x");
    expect(boton()).toBeEnabled();
  });

  it("envía el usuario (sin espacios sobrantes) y la contraseña", async () => {
    const user = userEvent.setup();
    renderWithProviders(<SignInForm />);

    await user.type(usuario(), "  ADMIN ");
    await user.type(clave(), "secreto");
    await user.click(boton());

    expect(startLogin).toHaveBeenCalledWith({ email: "ADMIN", password: "secreto" });
  });

  it("también envía con la tecla Enter", async () => {
    const user = userEvent.setup();
    renderWithProviders(<SignInForm />);

    await user.type(usuario(), "ADMIN");
    await user.type(clave(), "secreto{Enter}");

    expect(startLogin).toHaveBeenCalledOnce();
  });

  it("permite mostrar y ocultar la contraseña", async () => {
    const user = userEvent.setup();
    renderWithProviders(<SignInForm />);

    await user.click(screen.getByRole("button", { name: "Mostrar contraseña" }));
    expect(clave()).toHaveAttribute("type", "text");

    await user.click(screen.getByRole("button", { name: "Ocultar contraseña" }));
    expect(clave()).toHaveAttribute("type", "password");
  });

  it("deshabilita el botón y lo indica mientras inicia sesión", async () => {
    let terminar!: () => void;
    startLogin.mockImplementation(() => new Promise<void>((resolve) => (terminar = resolve)));
    const user = userEvent.setup();
    renderWithProviders(<SignInForm />);

    await user.type(usuario(), "ADMIN");
    await user.type(clave(), "x");
    await user.click(boton());

    expect(screen.getByRole("button", { name: /iniciando sesión/i })).toBeDisabled();

    terminar();
    await waitFor(() => expect(boton()).toBeEnabled());
  });

  it("muestra el error de la API en línea", () => {
    error = "Credenciales incorrectas";
    renderWithProviders(<SignInForm />);

    expect(screen.getByRole("alert")).toHaveTextContent("Credenciales incorrectas");
    expect(usuario()).toHaveAttribute("aria-invalid", "true");
  });

  it("descarta el error anterior al empezar a escribir", async () => {
    error = "Credenciales incorrectas";
    const user = userEvent.setup();
    renderWithProviders(<SignInForm />);

    await user.type(usuario(), "a");

    expect(clearError).toHaveBeenCalled();
  });

  it("avisa cuando Bloq Mayús está activado al escribir la contraseña", () => {
    renderWithProviders(<SignInForm />);

    fireEvent.keyUp(clave(), { key: "A", modifierCapsLock: true });
    expect(screen.getByText("Bloq Mayús está activado")).toBeInTheDocument();

    fireEvent.keyUp(clave(), { key: "a", modifierCapsLock: false });
    expect(screen.queryByText("Bloq Mayús está activado")).not.toBeInTheDocument();
  });
});
