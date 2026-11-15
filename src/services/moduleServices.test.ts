import { describe, it, expect, vi, beforeEach } from "vitest";
import { axiosClient } from "../infrastructure/api/AxiosClient";
import * as permisos from "./permisoService";
import * as perfiles from "./perfilService";
import * as usuarios from "./usuarioService";

vi.mock("../infrastructure/api/AxiosClient", () => ({
  axiosClient: { get: vi.fn(), post: vi.fn(), put: vi.fn(), delete: vi.fn() },
}));

const http = vi.mocked(axiosClient);
const respuesta = { id: 1 };

describe("servicios de los módulos (rutas de la API de Rust)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    http.get.mockResolvedValue({ data: respuesta });
    http.post.mockResolvedValue({ data: respuesta });
    http.put.mockResolvedValue({ data: respuesta });
    http.delete.mockResolvedValue({ data: undefined });
  });

  describe("permisos", () => {
    it("usa /permisos", async () => {
      await permisos.getPermisosRequest();
      await permisos.getPermisoByIdRequest(3);
      await permisos.createPermisoRequest({ nombre: "a", descripcion: "" });
      await permisos.updatePermisoRequest(3, { nombre: "b", descripcion: "" });
      await permisos.deletePermisoRequest(3);

      expect(http.get).toHaveBeenNthCalledWith(1, "/permisos");
      expect(http.get).toHaveBeenNthCalledWith(2, "/permisos/3");
      expect(http.post).toHaveBeenCalledWith("/permisos", { nombre: "a", descripcion: "" });
      expect(http.put).toHaveBeenCalledWith("/permisos/3", { nombre: "b", descripcion: "" });
      expect(http.delete).toHaveBeenCalledWith("/permisos/3");
    });

    it("devuelve el cuerpo de la respuesta", async () => {
      await expect(permisos.getPermisoByIdRequest(1)).resolves.toEqual(respuesta);
    });
  });

  describe("perfiles", () => {
    it("usa /perfiles", async () => {
      await perfiles.getPerfilesRequest();
      await perfiles.getPerfilByIdRequest(2);
      await perfiles.createPerfilRequest({ nombre: "a", descripcion: "" });
      await perfiles.updatePerfilRequest(2, { nombre: "b", descripcion: "" });
      await perfiles.deletePerfilRequest(2);

      expect(http.get).toHaveBeenNthCalledWith(1, "/perfiles");
      expect(http.get).toHaveBeenNthCalledWith(2, "/perfiles/2");
      expect(http.post).toHaveBeenCalledWith("/perfiles", { nombre: "a", descripcion: "" });
      expect(http.put).toHaveBeenCalledWith("/perfiles/2", { nombre: "b", descripcion: "" });
      expect(http.delete).toHaveBeenCalledWith("/perfiles/2");
    });

    it("reemplaza los permisos con PUT /perfiles/{id}/permisos", async () => {
      const lista = [{ permiso_id: 4, is_read: true, is_create: false, is_update: false, is_delete: false }];
      await perfiles.setPerfilPermisosRequest(2, lista);

      expect(http.put).toHaveBeenCalledWith("/perfiles/2/permisos", lista);
    });
  });

  describe("usuarios", () => {
    it("usa /usuarios", async () => {
      const crear = { usuario: "U", name: "N", apellido_paterno: "P", email: "u@t.com", password: "123456", is_activo: true };
      await usuarios.getUsuariosRequest();
      await usuarios.getUsuarioByIdRequest(5);
      await usuarios.createUsuarioRequest(crear);
      await usuarios.updateUsuarioRequest(5, { name: "Nuevo" });
      await usuarios.deleteUsuarioRequest(5);

      expect(http.get).toHaveBeenNthCalledWith(1, "/usuarios");
      expect(http.get).toHaveBeenNthCalledWith(2, "/usuarios/5");
      expect(http.post).toHaveBeenCalledWith("/usuarios", crear);
      expect(http.put).toHaveBeenCalledWith("/usuarios/5", { name: "Nuevo" });
      expect(http.delete).toHaveBeenCalledWith("/usuarios/5");
    });
  });

  it("propaga los errores de la API", async () => {
    http.get.mockRejectedValue(new Error("403"));
    await expect(usuarios.getUsuariosRequest()).rejects.toThrow("403");
  });
});
