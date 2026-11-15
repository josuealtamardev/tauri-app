import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Provider } from "react-redux";
import { HelmetProvider } from "react-helmet-async";
import Swal from "sweetalert2";

import App from "./App";
import { createStore } from "./store";
import { ThemeProvider } from "./context/ThemeContext";
import { loginRequest, renewTokenRequest } from "./services/authService";
import { adminUser } from "./test/utils";

vi.mock("./services/authService", () => ({
  loginRequest: vi.fn(),
  renewTokenRequest: vi.fn(),
}));
vi.mock("sweetalert2", () => ({ default: { fire: vi.fn() } }));

const response = { access_token: "token-nuevo", user: adminUser };

// La app completa tal como la monta main.tsx (App usa BrowserRouter).
const renderApp = () =>
  render(
    <ThemeProvider>
      <HelmetProvider>
        <Provider store={createStore()}>
          <App />
        </Provider>
      </HelmetProvider>
    </ThemeProvider>
  );

describe("App (flujo de inicio de sesión)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    window.history.pushState({}, "", "/");
    window.scrollTo = vi.fn() as unknown as typeof window.scrollTo;
  });

  it("sin sesión redirige al formulario de inicio de sesión", async () => {
    renderApp();

    expect(await screen.findByRole("heading", { name: "Iniciar Sesión" })).toBeInTheDocument();
    expect(window.location.pathname).toBe("/signin");
    expect(renewTokenRequest).not.toHaveBeenCalled();
  });

  it("al iniciar sesión muestra la pantalla de bienvenida", async () => {
    vi.mocked(loginRequest).mockResolvedValue(response);
    const user = userEvent.setup();
    renderApp();

    await user.type(await screen.findByPlaceholderText("Usuario o correo electrónico"), "JOSUE");
    await user.type(screen.getByPlaceholderText("Escribe tu contraseña"), "JOSUE");
    await user.click(screen.getByRole("button", { name: "Iniciar Sesión" }));

    expect(await screen.findByRole("heading", { name: "¡Bienvenido, Josue Perez Eulogio!" })).toBeInTheDocument();
    expect(loginRequest).toHaveBeenCalledWith({ email: "JOSUE", password: "JOSUE" });
    expect(localStorage.getItem("access_token")).toBe("token-nuevo");
    expect(window.location.pathname).toBe("/");
  });

  it("con credenciales incorrectas avisa y se queda en el formulario", async () => {
    vi.mocked(loginRequest).mockRejectedValue(new Error("Credenciales incorrectas"));
    const user = userEvent.setup();
    renderApp();

    await user.type(await screen.findByPlaceholderText("Usuario o correo electrónico"), "JOSUE");
    await user.type(screen.getByPlaceholderText("Escribe tu contraseña"), "mala");
    await user.click(screen.getByRole("button", { name: "Iniciar Sesión" }));

    await waitFor(() =>
      expect(Swal.fire).toHaveBeenCalledWith(expect.objectContaining({ text: "Credenciales incorrectas" }))
    );
    expect(screen.getByRole("heading", { name: "Iniciar Sesión" })).toBeInTheDocument();
    expect(localStorage.getItem("access_token")).toBeNull();
  });

  it("con un token guardado restaura la sesión sin pedir credenciales", async () => {
    localStorage.setItem("access_token", "token-guardado");
    vi.mocked(renewTokenRequest).mockResolvedValue(response);
    renderApp();

    expect(await screen.findByRole("heading", { name: "¡Bienvenido, Josue Perez Eulogio!" })).toBeInTheDocument();
    expect(renewTokenRequest).toHaveBeenCalledOnce();
  });

  it("si el token guardado venció vuelve al inicio de sesión", async () => {
    localStorage.setItem("access_token", "token-vencido");
    vi.mocked(renewTokenRequest).mockRejectedValue(new Error("Sesión expirada"));
    renderApp();

    expect(await screen.findByRole("heading", { name: "Iniciar Sesión" })).toBeInTheDocument();
    expect(localStorage.getItem("access_token")).toBeNull();
  });
});
