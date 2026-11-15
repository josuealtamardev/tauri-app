import { describe, it, expect, vi, beforeEach } from "vitest";
import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Route, Routes } from "react-router-dom";
import Swal from "sweetalert2";
import { AxiosError } from "axios";

import PermisosPage from "./PermisosPage";
import CreatePermisoPage from "./CreatePermisoPage";
import EditPermisoPage from "./EditPermisoPage";
import { axiosClient } from "../../infrastructure/api/AxiosClient";
import { gerenteUser, loggedInState, perfilConPermisos, renderWithProviders } from "../../test/utils";

vi.mock("../../infrastructure/api/AxiosClient", () => ({
  axiosClient: { get: vi.fn(), post: vi.fn(), put: vi.fn(), delete: vi.fn() },
}));
vi.mock("sweetalert2", () => ({ default: { fire: vi.fn() } }));

const http = vi.mocked(axiosClient);
const permisos = [
  { id: 1, nombre: "administrador", descripcion: "Acceso total" },
  { id: 5, nombre: "almacenes", descripcion: null },
];

const soloLectura = {
  ...gerenteUser,
  perfiles: [perfilConPermisos("lector", { permisos: { is_read: true } })],
};

describe("PermisosPage (listado)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    http.get.mockResolvedValue({ data: permisos });
    vi.mocked(Swal.fire).mockResolvedValue({ isConfirmed: true } as never);
  });

  it("lista los permisos que devuelve la API", async () => {
    renderWithProviders(<PermisosPage />, { preloadedState: loggedInState() });

    expect(await screen.findByText("almacenes")).toBeInTheDocument();
    expect(screen.getByText("administrador")).toBeInTheDocument();
    expect(screen.getByText("Acceso total")).toBeInTheDocument();
    expect(http.get).toHaveBeenCalledWith("/permisos");
  });

  it("el administrador ve «Nuevo permiso» y las acciones Editar y Eliminar", async () => {
    renderWithProviders(<PermisosPage />, { preloadedState: loggedInState() });
    await screen.findByText("almacenes");

    expect(screen.getByRole("link", { name: /nuevo permiso/i })).toHaveAttribute("href", "/permisos/nuevo");
    expect(screen.getByRole("link", { name: "Editar almacenes" })).toHaveAttribute("href", "/permisos/editar/5");
    expect(screen.getByRole("button", { name: "Eliminar almacenes" })).toBeInTheDocument();
  });

  it("con permiso solo de lectura no aparecen crear, editar ni eliminar", async () => {
    renderWithProviders(<PermisosPage />, { preloadedState: loggedInState({ user: soloLectura }) });
    await screen.findByText("almacenes");

    expect(screen.queryByRole("link", { name: /nuevo permiso/i })).not.toBeInTheDocument();
    expect(screen.queryByRole("link", { name: /editar/i })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /eliminar/i })).not.toBeInTheDocument();
    expect(screen.queryByText("Acciones")).not.toBeInTheDocument();
  });

  it("muestra el error de la API y permite reintentar", async () => {
    const error = new AxiosError("403", "ERR_BAD_REQUEST", undefined, undefined, {
      data: { error: "No tienes permiso para esta operación en el módulo 'permisos'" },
      status: 403,
    } as never);
    http.get.mockRejectedValueOnce(error);
    const user = userEvent.setup();
    renderWithProviders(<PermisosPage />, { preloadedState: loggedInState() });

    expect(await screen.findByRole("alert")).toHaveTextContent("No tienes permiso");

    await user.click(screen.getByRole("button", { name: "Reintentar" }));
    expect(await screen.findByText("almacenes")).toBeInTheDocument();
  });

  it("eliminar pide confirmación y quita la fila", async () => {
    http.delete.mockResolvedValue({ data: undefined });
    const user = userEvent.setup();
    renderWithProviders(<PermisosPage />, { preloadedState: loggedInState() });
    await screen.findByText("almacenes");

    await user.click(screen.getByRole("button", { name: "Eliminar almacenes" }));

    await waitFor(() => expect(http.delete).toHaveBeenCalledWith("/permisos/5"));
    await waitFor(() => expect(screen.queryByText("almacenes")).not.toBeInTheDocument());
    expect(Swal.fire).toHaveBeenCalledWith(expect.objectContaining({ showCancelButton: true }));
  });

  it("si se cancela la confirmación no se elimina nada", async () => {
    vi.mocked(Swal.fire).mockResolvedValue({ isConfirmed: false } as never);
    const user = userEvent.setup();
    renderWithProviders(<PermisosPage />, { preloadedState: loggedInState() });
    await screen.findByText("almacenes");

    await user.click(screen.getByRole("button", { name: "Eliminar almacenes" }));

    expect(http.delete).not.toHaveBeenCalled();
    expect(screen.getByText("almacenes")).toBeInTheDocument();
  });

  it("si la API rechaza la eliminación, la fila se conserva y se avisa", async () => {
    http.delete.mockRejectedValue(new Error("El permiso 'administrador' no puede eliminarse"));
    const user = userEvent.setup();
    renderWithProviders(<PermisosPage />, { preloadedState: loggedInState() });
    await screen.findByText("almacenes");

    await user.click(screen.getByRole("button", { name: "Eliminar administrador" }));

    await waitFor(() =>
      expect(Swal.fire).toHaveBeenCalledWith(expect.objectContaining({ html: expect.stringContaining("no puede eliminarse") }))
    );
    expect(screen.getByText("administrador")).toBeInTheDocument();
  });
});

describe("CreatePermisoPage", () => {
  const renderCreate = () =>
    renderWithProviders(
      <Routes>
        <Route path="/permisos/nuevo" element={<CreatePermisoPage />} />
        <Route path="/permisos" element={<p>Listado de permisos</p>} />
      </Routes>,
      { route: "/permisos/nuevo", preloadedState: loggedInState() }
    );

  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(Swal.fire).mockResolvedValue({ isConfirmed: true } as never);
  });

  it("no envía nada si falta el nombre y muestra el error", async () => {
    const user = userEvent.setup();
    renderCreate();

    await user.click(screen.getByRole("button", { name: "Crear permiso" }));

    expect(await screen.findByText("El nombre es requerido")).toBeInTheDocument();
    expect(http.post).not.toHaveBeenCalled();
  });

  it("crea el permiso y vuelve al listado", async () => {
    http.post.mockResolvedValue({ data: { id: 9, nombre: "almacenes", descripcion: "Módulo" } });
    const user = userEvent.setup();
    renderCreate();

    await user.type(screen.getByLabelText(/^nombre/i), "  almacenes ");
    await user.type(screen.getByLabelText(/descripción/i), "Módulo");
    await user.click(screen.getByRole("button", { name: "Crear permiso" }));

    await waitFor(() => expect(http.post).toHaveBeenCalledWith("/permisos", { nombre: "almacenes", descripcion: "Módulo" }));
    expect(await screen.findByText("Listado de permisos")).toBeInTheDocument();
  });

  it("si la API rechaza (nombre repetido) se queda en el formulario y avisa", async () => {
    http.post.mockRejectedValue(new Error("El nombre de este permiso ya se encuentra registrado"));
    const user = userEvent.setup();
    renderCreate();

    await user.type(screen.getByLabelText(/^nombre/i), "usuarios");
    await user.click(screen.getByRole("button", { name: "Crear permiso" }));

    await waitFor(() =>
      expect(Swal.fire).toHaveBeenCalledWith(expect.objectContaining({ html: "El nombre de este permiso ya se encuentra registrado" }))
    );
    expect(screen.queryByText("Listado de permisos")).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Crear permiso" })).toBeEnabled();
  });
});

describe("EditPermisoPage", () => {
  const renderEdit = () =>
    renderWithProviders(
      <Routes>
        <Route path="/permisos/editar/:id" element={<EditPermisoPage />} />
        <Route path="/permisos" element={<p>Listado de permisos</p>} />
      </Routes>,
      { route: "/permisos/editar/5", preloadedState: loggedInState() }
    );

  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(Swal.fire).mockResolvedValue({ isConfirmed: true } as never);
  });

  it("carga el permiso, lo edita y guarda con PUT", async () => {
    http.get.mockResolvedValue({ data: { id: 5, nombre: "almacenes", descripcion: "Antes" } });
    http.put.mockResolvedValue({ data: { id: 5, nombre: "almacenes", descripcion: "Después" } });
    const user = userEvent.setup();
    renderEdit();

    const descripcion = await screen.findByLabelText(/descripción/i);
    expect(http.get).toHaveBeenCalledWith("/permisos/5");
    expect(descripcion).toHaveValue("Antes");

    await user.clear(descripcion);
    await user.type(descripcion, "Después");
    await user.click(screen.getByRole("button", { name: "Guardar cambios" }));

    await waitFor(() => expect(http.put).toHaveBeenCalledWith("/permisos/5", { nombre: "almacenes", descripcion: "Después" }));
    expect(await screen.findByText("Listado de permisos")).toBeInTheDocument();
  });

  it("si el permiso no existe muestra el error en lugar del formulario", async () => {
    http.get.mockRejectedValue(new Error("El permiso no existe"));
    renderEdit();

    expect(await screen.findByRole("alert")).toHaveTextContent("El permiso no existe");
    expect(screen.queryByRole("button", { name: "Guardar cambios" })).not.toBeInTheDocument();
  });
});

describe("PermisosPage (búsqueda)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    http.get.mockResolvedValue({ data: permisos });
  });

  it("filtra el listado al escribir en el buscador", async () => {
    vi.mocked(Swal.fire).mockResolvedValue({ isConfirmed: true } as never);
    const user = userEvent.setup();
    renderWithProviders(<PermisosPage />, { preloadedState: loggedInState() });
    await screen.findByText("almacenes");

    await user.type(screen.getByPlaceholderText(/buscar/i), "almac");
    expect(screen.getByText("almacenes")).toBeInTheDocument();
    expect(screen.queryByText("administrador")).not.toBeInTheDocument();

    await user.clear(screen.getByPlaceholderText(/buscar/i));
    await user.type(screen.getByPlaceholderText(/buscar/i), "zzz");
    expect(await screen.findByText("Sin resultados")).toBeInTheDocument();
  });
});
