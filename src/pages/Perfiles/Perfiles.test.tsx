import { describe, it, expect, vi, beforeEach } from "vitest";
import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Route, Routes } from "react-router-dom";
import Swal from "sweetalert2";

import PerfilesPage from "./PerfilesPage";
import CreatePerfilPage from "./CreatePerfilPage";
import EditPerfilPage from "./EditPerfilPage";
import { axiosClient } from "../../infrastructure/api/AxiosClient";
import { gerenteUser, loggedInState, perfilConPermisos, renderWithProviders } from "../../test/utils";

vi.mock("../../infrastructure/api/AxiosClient", () => ({
  axiosClient: { get: vi.fn(), post: vi.fn(), put: vi.fn(), delete: vi.fn() },
}));
vi.mock("sweetalert2", () => ({ default: { fire: vi.fn() } }));

const http = vi.mocked(axiosClient);

const catalogo = [
  { id: 1, nombre: "administrador", descripcion: "Acceso total" },
  { id: 4, nombre: "usuarios", descripcion: "Módulo de usuarios" },
];
const perfiles = [
  { id: 1, nombre: "administrador", descripcion: "Todo", permisos: [{ permiso_id: 1, permiso_nombre: "administrador", is_read: true, is_create: true, is_update: true, is_delete: true }] },
  { id: 2, nombre: "gerente", descripcion: null, permisos: [] },
];

/** Reparte las respuestas GET según la ruta. */
const apiGet = (extra: Record<string, unknown> = {}) =>
  http.get.mockImplementation(async (url: string) => {
    const data = { "/permisos": catalogo, "/perfiles": perfiles, ...extra }[url];
    if (data === undefined) throw new Error(`GET inesperado: ${url}`);
    return { data };
  });

const soloLectura = { ...gerenteUser, perfiles: [perfilConPermisos("lector", { perfiles: { is_read: true } })] };
const puedeEditarPerfiles = {
  ...gerenteUser,
  perfiles: [perfilConPermisos("editor", { perfiles: { is_read: true, is_create: true, is_update: true } })],
};

beforeEach(() => {
  vi.clearAllMocks();
  vi.mocked(Swal.fire).mockResolvedValue({ isConfirmed: true } as never);
});

describe("PerfilesPage (listado)", () => {
  it("lista los perfiles con la cantidad de módulos con acceso", async () => {
    apiGet();
    renderWithProviders(<PerfilesPage />, { preloadedState: loggedInState() });

    expect(await screen.findByText("gerente")).toBeInTheDocument();
    expect(screen.getByText("Todo")).toBeInTheDocument();
    expect(http.get).toHaveBeenCalledWith("/perfiles");
  });

  it("el administrador puede crear, editar y eliminar", async () => {
    apiGet();
    renderWithProviders(<PerfilesPage />, { preloadedState: loggedInState() });
    await screen.findByText("gerente");

    expect(screen.getByRole("link", { name: /nuevo perfil/i })).toHaveAttribute("href", "/perfiles/nuevo");
    expect(screen.getByRole("link", { name: "Editar gerente" })).toHaveAttribute("href", "/perfiles/editar/2");
    expect(screen.getByRole("button", { name: "Eliminar gerente" })).toBeInTheDocument();
  });

  it("con permiso solo de lectura no hay acciones", async () => {
    apiGet();
    renderWithProviders(<PerfilesPage />, { preloadedState: loggedInState({ user: soloLectura }) });
    await screen.findByText("gerente");

    expect(screen.queryByRole("link", { name: /nuevo perfil/i })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /eliminar/i })).not.toBeInTheDocument();
  });

  it("eliminar un perfil pide confirmación y lo quita de la lista", async () => {
    apiGet();
    http.delete.mockResolvedValue({ data: undefined });
    const user = userEvent.setup();
    renderWithProviders(<PerfilesPage />, { preloadedState: loggedInState() });
    await screen.findByText("gerente");

    await user.click(screen.getByRole("button", { name: "Eliminar gerente" }));

    await waitFor(() => expect(http.delete).toHaveBeenCalledWith("/perfiles/2"));
    await waitFor(() => expect(screen.queryByText("gerente")).not.toBeInTheDocument());
  });
});

describe("CreatePerfilPage", () => {
  const renderCreate = (user = undefined as undefined | typeof gerenteUser) =>
    renderWithProviders(
      <Routes>
        <Route path="/perfiles/nuevo" element={<CreatePerfilPage />} />
        <Route path="/perfiles" element={<p>Listado de perfiles</p>} />
      </Routes>,
      { route: "/perfiles/nuevo", preloadedState: loggedInState(user ? { user } : {}) }
    );

  it("el administrador ve la matriz de permisos con todos los módulos", async () => {
    apiGet();
    renderCreate();

    expect(await screen.findByRole("checkbox", { name: "usuarios: Ver" })).toBeInTheDocument();
    expect(screen.getByRole("checkbox", { name: "administrador: Eliminar" })).toBeInTheDocument();
    expect(http.get).toHaveBeenCalledWith("/permisos");
  });

  it("valida que el nombre sea obligatorio", async () => {
    apiGet();
    const user = userEvent.setup();
    renderCreate();
    await screen.findByRole("checkbox", { name: "usuarios: Ver" });

    await user.click(screen.getByRole("button", { name: "Crear perfil" }));

    expect(await screen.findByText("El nombre es requerido")).toBeInTheDocument();
    expect(http.post).not.toHaveBeenCalled();
  });

  it("crea el perfil enviando los permisos marcados", async () => {
    apiGet();
    http.post.mockResolvedValue({ data: { id: 7, nombre: "compras", descripcion: "Compras", permisos: [] } });
    const user = userEvent.setup();
    renderCreate();

    await user.type(await screen.findByLabelText(/^nombre/i), "compras");
    await user.type(screen.getByLabelText(/descripción/i), "Compras");
    await user.click(await screen.findByRole("checkbox", { name: "usuarios: Ver" }));
    await user.click(screen.getByRole("checkbox", { name: "usuarios: Editar" }));
    await user.click(screen.getByRole("button", { name: "Crear perfil" }));

    await waitFor(() =>
      expect(http.post).toHaveBeenCalledWith("/perfiles", {
        nombre: "compras",
        descripcion: "Compras",
        permisos: [
          { permiso_id: 4, permiso_nombre: "usuarios", is_read: true, is_create: false, is_update: true, is_delete: false },
        ],
      })
    );
    expect(await screen.findByText("Listado de perfiles")).toBeInTheDocument();
  });

  it("desmarcar la última acción de un módulo lo quita del envío", async () => {
    apiGet();
    http.post.mockResolvedValue({ data: { id: 7, nombre: "x", permisos: [] } });
    const user = userEvent.setup();
    renderCreate();

    await user.type(await screen.findByLabelText(/^nombre/i), "x");
    const ver = await screen.findByRole("checkbox", { name: "usuarios: Ver" });
    await user.click(ver);
    await user.click(ver);
    await user.click(screen.getByRole("button", { name: "Crear perfil" }));

    await waitFor(() => expect(http.post).toHaveBeenCalledWith("/perfiles", { nombre: "x", descripcion: "", permisos: [] }));
  });

  it("quien no es administrador no ve la matriz ni envía permisos", async () => {
    http.get.mockRejectedValue(new Error("no debe pedir /permisos"));
    http.post.mockResolvedValue({ data: { id: 8, nombre: "ventas", permisos: [] } });
    const user = userEvent.setup();
    renderCreate(puedeEditarPerfiles as typeof gerenteUser);

    expect(screen.queryByRole("checkbox")).not.toBeInTheDocument();
    expect(screen.getByText(/solo un administrador puede cambiar los permisos/i)).toBeInTheDocument();

    await user.type(screen.getByLabelText(/^nombre/i), "ventas");
    await user.click(screen.getByRole("button", { name: "Crear perfil" }));

    await waitFor(() => expect(http.post).toHaveBeenCalledWith("/perfiles", { nombre: "ventas", descripcion: "" }));
    expect(http.get).not.toHaveBeenCalled();
  });
});

describe("EditPerfilPage", () => {
  const renderEdit = (user = undefined as undefined | typeof gerenteUser) =>
    renderWithProviders(
      <Routes>
        <Route path="/perfiles/editar/:id" element={<EditPerfilPage />} />
        <Route path="/perfiles" element={<p>Listado de perfiles</p>} />
      </Routes>,
      { route: "/perfiles/editar/2", preloadedState: loggedInState(user ? { user } : {}) }
    );
  const gerente = {
    id: 2,
    nombre: "gerente",
    descripcion: "Gerencia",
    permisos: [{ permiso_id: 4, permiso_nombre: "usuarios", is_read: true, is_create: false, is_update: false, is_delete: false }],
  };

  it("precarga los permisos del perfil y guarda datos y permisos en dos llamadas", async () => {
    apiGet({ "/perfiles/2": gerente });
    http.put.mockResolvedValue({ data: gerente });
    const user = userEvent.setup();
    renderEdit();

    expect(await screen.findByDisplayValue("gerente")).toBeInTheDocument();
    expect(await screen.findByRole("checkbox", { name: "usuarios: Ver" })).toBeChecked();
    expect(screen.getByRole("checkbox", { name: "usuarios: Crear" })).not.toBeChecked();

    await user.click(screen.getByRole("checkbox", { name: "usuarios: Crear" }));
    await user.click(screen.getByRole("button", { name: "Guardar cambios" }));

    await waitFor(() => expect(http.put).toHaveBeenCalledWith("/perfiles/2", { nombre: "gerente", descripcion: "Gerencia" }));
    expect(http.put).toHaveBeenCalledWith("/perfiles/2/permisos", [
      { permiso_id: 4, permiso_nombre: "usuarios", is_read: true, is_create: true, is_update: false, is_delete: false },
    ]);
    expect(await screen.findByText("Listado de perfiles")).toBeInTheDocument();
  });

  it("quien no es administrador solo actualiza nombre y descripción", async () => {
    apiGet({ "/perfiles/2": gerente });
    http.put.mockResolvedValue({ data: gerente });
    const user = userEvent.setup();
    renderEdit(puedeEditarPerfiles as typeof gerenteUser);

    const nombre = await screen.findByDisplayValue("gerente");
    await user.clear(nombre);
    await user.type(nombre, "gerente general");
    await user.click(screen.getByRole("button", { name: "Guardar cambios" }));

    await waitFor(() => expect(http.put).toHaveBeenCalledTimes(1));
    expect(http.put).toHaveBeenCalledWith("/perfiles/2", { nombre: "gerente general", descripcion: "Gerencia" });
  });
});
