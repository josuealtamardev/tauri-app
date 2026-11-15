import { describe, it, expect, vi, beforeEach } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Provider } from "react-redux";
import { HelmetProvider } from "react-helmet-async";

import App from "./App";
import { createStore } from "./store";
import { ThemeProvider } from "./context/ThemeContext";
import { renewTokenRequest } from "./services/authService";
import { axiosClient } from "./infrastructure/api/AxiosClient";
import { adminUser, gerenteUser, sinPermisosUser } from "./test/utils";
import type { User } from "./types/auth/User";

vi.mock("./services/authService", () => ({ loginRequest: vi.fn(), renewTokenRequest: vi.fn() }));
vi.mock("./infrastructure/api/AxiosClient", () => ({
  axiosClient: { get: vi.fn(), post: vi.fn(), put: vi.fn(), delete: vi.fn() },
}));
vi.mock("sweetalert2", () => ({ default: { fire: vi.fn() } }));

const http = vi.mocked(axiosClient);

const usuarios = [
  { id: 2, usuario: "CARLOS", name: "Carlos", apellido_paterno: "Ruiz", apellido_materno: null, email: "carlos@example.com", is_activo: true, perfiles: [] },
];

/** Abre la app en `ruta` con una sesión guardada de `user` (se restaura con /auth/renew). */
const abrirApp = (ruta: string, user: User) => {
  window.history.pushState({}, "", ruta);
  localStorage.setItem("access_token", "token");
  vi.mocked(renewTokenRequest).mockResolvedValue({ access_token: "token", user });
  return render(
    <ThemeProvider>
      <HelmetProvider>
        <Provider store={createStore()}>
          <App />
        </Provider>
      </HelmetProvider>
    </ThemeProvider>
  );
};

const bienvenida = () => screen.findByRole("heading", { name: /^¡bienvenido/i });

describe("App: rutas de los módulos protegidas por permisos", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    window.scrollTo = vi.fn() as unknown as typeof window.scrollTo;
    http.get.mockImplementation(async (url: string) => ({ data: url === "/usuarios" ? usuarios : [] }));
  });

  it("el administrador entra a Usuarios, Perfiles y Permisos", async () => {
    abrirApp("/usuarios", adminUser);
    expect(await screen.findByText("Listado de usuarios")).toBeInTheDocument();
    expect(await screen.findByText("Carlos Ruiz")).toBeInTheDocument();
  });

  it("un perfil con permiso sobre usuarios entra al listado de usuarios", async () => {
    abrirApp("/usuarios", gerenteUser);
    expect(await screen.findByText("Listado de usuarios")).toBeInTheDocument();
  });

  it("sin permiso sobre perfiles, /perfiles lo manda a la bienvenida y no consulta la API", async () => {
    abrirApp("/perfiles", gerenteUser);

    expect(await bienvenida()).toBeInTheDocument();
    expect(window.location.pathname).toBe("/");
    expect(http.get).not.toHaveBeenCalledWith("/perfiles");
  });

  it("sin permiso sobre permisos, /permisos lo manda a la bienvenida", async () => {
    abrirApp("/permisos", gerenteUser);
    expect(await bienvenida()).toBeInTheDocument();
    expect(window.location.pathname).toBe("/");
  });

  it("ver usuarios no permite crearlos: /usuarios/nuevo redirige", async () => {
    abrirApp("/usuarios/nuevo", gerenteUser);
    expect(await bienvenida()).toBeInTheDocument();
    expect(window.location.pathname).toBe("/");
  });

  it("pero editar sí: /usuarios/editar/2 abre el formulario de edición", async () => {
    http.get.mockImplementation(async (url: string) => ({ data: url === "/usuarios/2" ? usuarios[0] : [] }));
    abrirApp("/usuarios/editar/2", gerenteUser);

    expect(await screen.findByDisplayValue("CARLOS")).toBeInTheDocument();
    expect(window.location.pathname).toBe("/usuarios/editar/2");
  });

  it("un usuario sin ningún permiso es redirigido desde cualquier módulo", async () => {
    abrirApp("/usuarios", sinPermisosUser);
    expect(await bienvenida()).toBeInTheDocument();
    expect(http.get).not.toHaveBeenCalled();
  });

  it("sin sesión, un módulo lleva al inicio de sesión", async () => {
    window.history.pushState({}, "", "/usuarios");
    render(
      <ThemeProvider>
        <HelmetProvider>
          <Provider store={createStore()}>
            <App />
          </Provider>
        </HelmetProvider>
      </ThemeProvider>
    );

    expect(await screen.findByRole("heading", { name: "Bienvenido de nuevo" })).toBeInTheDocument();
    expect(window.location.pathname).toBe("/signin");
  });

  it("desde el sidebar se navega a un módulo permitido", async () => {
    const user = userEvent.setup();
    abrirApp("/", adminUser);
    await bienvenida();

    fireEvent.mouseEnter(screen.getByRole("complementary"));
    await user.click(screen.getByRole("link", { name: "Usuarios" }));

    expect(await screen.findByText("Listado de usuarios")).toBeInTheDocument();
    expect(window.location.pathname).toBe("/usuarios");
  });

  it("el sidebar solo ofrece los módulos permitidos al perfil", async () => {
    abrirApp("/", gerenteUser);
    await bienvenida();

    fireEvent.mouseEnter(screen.getByRole("complementary"));

    expect(screen.getByRole("link", { name: "Usuarios" })).toBeInTheDocument();
    expect(screen.queryByRole("link", { name: "Perfiles" })).not.toBeInTheDocument();
    expect(screen.queryByRole("link", { name: "Permisos" })).not.toBeInTheDocument();
  });
});
