import { describe, it, expect, vi, beforeEach } from "vitest";
import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Route, Routes } from "react-router-dom";
import Swal from "sweetalert2";

import UsuariosPage from "./UsuariosPage";
import CreateUsuarioPage from "./CreateUsuarioPage";
import EditUsuarioPage from "./EditUsuarioPage";
import { axiosClient } from "../../infrastructure/api/AxiosClient";
import { adminUser, gerenteUser, loggedInState, renderWithProviders } from "../../test/utils";
import type { User } from "../../types/auth/User";

vi.mock("../../infrastructure/api/AxiosClient", () => ({
  axiosClient: { get: vi.fn(), post: vi.fn(), put: vi.fn(), delete: vi.fn() },
}));
vi.mock("sweetalert2", () => ({ default: { fire: vi.fn() } }));

const http = vi.mocked(axiosClient);

const perfiles = [
  { id: 1, nombre: "administrador", permisos: [] },
  { id: 2, nombre: "compras", permisos: [] },
];
const usuarios = [
  { id: 1, usuario: "ADMIN", name: "ana", apellido_paterno: "garcia", apellido_materno: "lopez", email: "ana@example.com", is_activo: true, perfiles: [{ id: 1, nombre: "administrador" }] },
  { id: 2, usuario: "CARLOS", name: "CARLOS MARIO", apellido_paterno: "RUIZ", apellido_materno: null, email: "carlos@example.com", is_activo: false, perfiles: [] },
];

const apiGet = (extra: Record<string, unknown> = {}) =>
  http.get.mockImplementation(async (url: string) => {
    const data = { "/usuarios": usuarios, "/perfiles": perfiles, ...extra }[url];
    if (data === undefined) throw new Error(`GET inesperado: ${url}`);
    return { data };
  });

const estado = (user?: User) => loggedInState(user ? { user } : {});

beforeEach(() => {
  vi.clearAllMocks();
  vi.mocked(Swal.fire).mockResolvedValue({ isConfirmed: true } as never);
});

describe("UsuariosPage (listado)", () => {
  it("muestra nombre completo, correo, perfiles y estado de cada usuario", async () => {
    apiGet();
    renderWithProviders(<UsuariosPage />, { preloadedState: estado() });

    expect(await screen.findByText("Carlos Mario Ruiz")).toBeInTheDocument();
    expect(screen.getByText("Ana Garcia Lopez")).toBeInTheDocument();
    expect(screen.getByText("carlos@example.com")).toBeInTheDocument();
    expect(screen.getByText("administrador")).toBeInTheDocument();
    expect(screen.getByText("Activo")).toBeInTheDocument();
    expect(screen.getByText("Inactivo")).toBeInTheDocument();
  });

  it("el administrador ve «Nuevo usuario» y Editar/Eliminar, pero no puede eliminarse a sí mismo", async () => {
    apiGet();
    renderWithProviders(<UsuariosPage />, { preloadedState: estado() });
    await screen.findByText("Carlos Mario Ruiz");

    expect(screen.getByRole("link", { name: /nuevo usuario/i })).toHaveAttribute("href", "/usuarios/nuevo");
    expect(screen.getByRole("link", { name: "Editar CARLOS" })).toHaveAttribute("href", "/usuarios/editar/2");
    expect(screen.getByRole("button", { name: "Eliminar CARLOS" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Editar ADMIN" })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Eliminar ADMIN" })).not.toBeInTheDocument();
  });

  it("un perfil que solo puede ver y editar usuarios no ve crear ni eliminar", async () => {
    apiGet();
    renderWithProviders(<UsuariosPage />, { preloadedState: estado(gerenteUser) });
    await screen.findByText("Carlos Mario Ruiz");

    expect(screen.queryByRole("link", { name: /nuevo usuario/i })).not.toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Editar CARLOS" })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /eliminar/i })).not.toBeInTheDocument();
  });

  it("eliminar confirma, llama a la API y quita al usuario", async () => {
    apiGet();
    http.delete.mockResolvedValue({ data: undefined });
    const user = userEvent.setup();
    renderWithProviders(<UsuariosPage />, { preloadedState: estado() });
    await screen.findByText("Carlos Mario Ruiz");

    await user.click(screen.getByRole("button", { name: "Eliminar CARLOS" }));

    await waitFor(() => expect(http.delete).toHaveBeenCalledWith("/usuarios/2"));
    await waitFor(() => expect(screen.queryByText("Carlos Mario Ruiz")).not.toBeInTheDocument());
  });
});

describe("CreateUsuarioPage", () => {
  const renderCreate = (user?: User) =>
    renderWithProviders(
      <Routes>
        <Route path="/usuarios/nuevo" element={<CreateUsuarioPage />} />
        <Route path="/usuarios" element={<p>Listado de usuarios</p>} />
      </Routes>,
      { route: "/usuarios/nuevo", preloadedState: estado(user) }
    );

  const llenar = async (user: ReturnType<typeof userEvent.setup>) => {
    await user.type(screen.getByLabelText(/^usuario\s*\*/i), "NUEVO");
    await user.type(screen.getByLabelText(/correo electrónico/i), "nuevo@example.com");
    await user.type(screen.getByLabelText(/nombre\(s\)/i), "Nuevo");
    await user.type(screen.getByLabelText(/apellido paterno/i), "Gómez");
    await user.type(screen.getByLabelText(/^contraseña/i), "Clave123");
  };

  it("valida los campos obligatorios, el correo y la contraseña", async () => {
    apiGet();
    const user = userEvent.setup();
    renderCreate();
    await screen.findByLabelText("compras");

    await user.type(screen.getByLabelText(/correo electrónico/i), "no-es-correo");
    await user.type(screen.getByLabelText(/^contraseña/i), "123");
    await user.click(screen.getByRole("button", { name: "Crear usuario" }));

    expect(await screen.findByText("El usuario es requerido")).toBeInTheDocument();
    expect(screen.getByText("El nombre es requerido")).toBeInTheDocument();
    expect(screen.getByText("El apellido paterno es requerido")).toBeInTheDocument();
    expect(screen.getByText("El correo no es válido")).toBeInTheDocument();
    expect(screen.getByText("Mínimo 6 caracteres")).toBeInTheDocument();
    expect(http.post).not.toHaveBeenCalled();
  });

  it("el administrador crea el usuario con los perfiles elegidos", async () => {
    apiGet();
    http.post.mockResolvedValue({ data: { ...usuarios[1], id: 9, usuario: "NUEVO", perfiles: [] } });
    const user = userEvent.setup();
    renderCreate();

    await llenar(user);
    await user.click(await screen.findByLabelText("compras"));
    await user.click(screen.getByRole("button", { name: "Crear usuario" }));

    await waitFor(() =>
      expect(http.post).toHaveBeenCalledWith("/usuarios", {
        usuario: "NUEVO",
        name: "Nuevo",
        apellido_paterno: "Gómez",
        email: "nuevo@example.com",
        password: "Clave123",
        is_activo: true,
        perfil_ids: [2],
      })
    );
    expect(await screen.findByText("Listado de usuarios")).toBeInTheDocument();
  });

  it("quien no es administrador no ve los perfiles y no envía perfil_ids", async () => {
    http.post.mockResolvedValue({ data: { ...usuarios[1], id: 9 } });
    const user = userEvent.setup();
    const puedeCrear: User = {
      ...gerenteUser,
      perfiles: [{ id: 5, nombre: "rrhh", permisos: [{ permiso_id: 1, permiso_nombre: "usuarios", is_read: true, is_create: true, is_update: false, is_delete: false }] }],
    };
    renderCreate(puedeCrear);

    expect(screen.queryByLabelText("compras")).not.toBeInTheDocument();
    expect(screen.getByText(/solo un administrador puede asignar/i)).toBeInTheDocument();

    await llenar(user);
    await user.click(screen.getByRole("button", { name: "Crear usuario" }));

    await waitFor(() => expect(http.post).toHaveBeenCalledTimes(1));
    expect(http.post.mock.calls[0][1]).not.toHaveProperty("perfil_ids");
    expect(http.get).not.toHaveBeenCalled();
  });

  it("si la API rechaza (usuario repetido) avisa y no navega", async () => {
    apiGet();
    http.post.mockRejectedValue(new Error("El nombre de usuario ya está registrado"));
    const user = userEvent.setup();
    renderCreate();

    await llenar(user);
    await user.click(screen.getByRole("button", { name: "Crear usuario" }));

    await waitFor(() =>
      expect(Swal.fire).toHaveBeenCalledWith(expect.objectContaining({ html: "El nombre de usuario ya está registrado" }))
    );
    expect(screen.queryByText("Listado de usuarios")).not.toBeInTheDocument();
  });
});

describe("EditUsuarioPage", () => {
  const renderEdit = (user?: User) =>
    renderWithProviders(
      <Routes>
        <Route path="/usuarios/editar/:id" element={<EditUsuarioPage />} />
        <Route path="/usuarios" element={<p>Listado de usuarios</p>} />
      </Routes>,
      { route: "/usuarios/editar/2", preloadedState: estado(user) }
    );
  const carlos = { ...usuarios[1], perfiles: [{ id: 2, nombre: "compras" }] };

  it("precarga el usuario y guarda SIN contraseña si se deja en blanco", async () => {
    apiGet({ "/usuarios/2": carlos });
    http.put.mockResolvedValue({ data: carlos });
    const user = userEvent.setup();
    renderEdit();

    expect(await screen.findByDisplayValue("CARLOS")).toBeInTheDocument();
    expect(await screen.findByLabelText("compras")).toBeChecked();
    expect(screen.getByLabelText("administrador")).not.toBeChecked();
    expect(screen.getByLabelText(/^contraseña/i)).toHaveValue("");

    await user.click(screen.getByLabelText("Usuario activo"));
    await user.click(screen.getByRole("button", { name: "Guardar cambios" }));

    await waitFor(() => expect(http.put).toHaveBeenCalledTimes(1));
    const [url, body] = http.put.mock.calls[0];
    expect(url).toBe("/usuarios/2");
    expect(body).not.toHaveProperty("password");
    expect(body).toMatchObject({ usuario: "CARLOS", is_activo: true, perfil_ids: [2], apellido_materno: "" });
    expect(await screen.findByText("Listado de usuarios")).toBeInTheDocument();
  });

  it("envía la contraseña solo si se escribió una nueva", async () => {
    apiGet({ "/usuarios/2": carlos });
    http.put.mockResolvedValue({ data: carlos });
    const user = userEvent.setup();
    renderEdit();

    await screen.findByDisplayValue("CARLOS");
    await user.type(screen.getByLabelText(/^contraseña/i), "NuevaClave1");
    await user.click(screen.getByRole("button", { name: "Guardar cambios" }));

    await waitFor(() => expect(http.put).toHaveBeenCalledTimes(1));
    expect(http.put.mock.calls[0][1]).toMatchObject({ password: "NuevaClave1" });
  });

  it("cambiar los perfiles envía el arreglo completo", async () => {
    apiGet({ "/usuarios/2": carlos });
    http.put.mockResolvedValue({ data: carlos });
    const user = userEvent.setup();
    renderEdit();

    await screen.findByDisplayValue("CARLOS");
    await user.click(await screen.findByLabelText("administrador"));
    await user.click(screen.getByLabelText("compras"));
    await user.click(screen.getByRole("button", { name: "Guardar cambios" }));

    await waitFor(() => expect(http.put).toHaveBeenCalledTimes(1));
    expect(http.put.mock.calls[0][1]).toMatchObject({ perfil_ids: [1] });
  });

  it("quien no es administrador edita sin perfil_ids", async () => {
    apiGet({ "/usuarios/2": carlos });
    http.put.mockResolvedValue({ data: carlos });
    const user = userEvent.setup();
    renderEdit(gerenteUser);

    const nombre = await screen.findByLabelText(/nombre\(s\)/i);
    await user.clear(nombre);
    await user.type(nombre, "Carlos");
    await user.click(screen.getByRole("button", { name: "Guardar cambios" }));

    await waitFor(() => expect(http.put).toHaveBeenCalledTimes(1));
    expect(http.put.mock.calls[0][1]).not.toHaveProperty("perfil_ids");
    expect(http.put.mock.calls[0][1]).toMatchObject({ name: "Carlos" });
  });

  it("muestra el error si el usuario no existe", async () => {
    http.get.mockRejectedValue(new Error("El usuario no existe"));
    renderEdit();

    expect(await screen.findByRole("alert")).toHaveTextContent("El usuario no existe");
  });
});

describe("administrador de prueba", () => {
  it("es administrador por su permiso, no por el nombre del perfil", () => {
    expect(adminUser.perfiles[0].permisos?.some((p) => p.permiso_nombre === "administrador")).toBe(true);
  });
});
