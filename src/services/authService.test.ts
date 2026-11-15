import { describe, it, expect, vi, beforeEach } from "vitest";
import { loginRequest, renewTokenRequest } from "./authService";
import { axiosClient } from "../infrastructure/api/AxiosClient";
import { adminUser } from "../test/utils";

vi.mock("../infrastructure/api/AxiosClient", () => ({
  axiosClient: { post: vi.fn() },
}));

const response = { access_token: "abc", user: adminUser };

describe("authService", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("loginRequest", () => {
    it("hace POST a /auth/login con las credenciales y devuelve el cuerpo", async () => {
      vi.mocked(axiosClient.post).mockResolvedValue({ data: response });
      const dto = { email: "ADMIN", password: "Clave1234" };

      const result = await loginRequest(dto);

      expect(axiosClient.post).toHaveBeenCalledWith("/auth/login", dto);
      expect(result).toEqual(response);
    });

    it("propaga el error si las credenciales son incorrectas", async () => {
      vi.mocked(axiosClient.post).mockRejectedValue(new Error("401"));
      await expect(loginRequest({ email: "x", password: "y" })).rejects.toThrow("401");
    });
  });

  describe("renewTokenRequest", () => {
    it("hace POST a /auth/renew y devuelve el cuerpo", async () => {
      vi.mocked(axiosClient.post).mockResolvedValue({ data: response });

      await expect(renewTokenRequest()).resolves.toEqual(response);
      expect(axiosClient.post).toHaveBeenCalledWith("/auth/renew");
    });

    it("borra el token guardado si la renovación falla", async () => {
      localStorage.setItem("access_token", "viejo");
      vi.mocked(axiosClient.post).mockRejectedValue(new Error("401"));

      await expect(renewTokenRequest()).rejects.toThrow("401");
      expect(localStorage.getItem("access_token")).toBeNull();
    });
  });
});
