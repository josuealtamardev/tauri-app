import { describe, it, expect, vi, beforeEach } from "vitest";
import { LoginUseCase, RenewTokenUseCase } from ".";
import { loginRequest, renewTokenRequest } from "../../services/authService";
import { adminUser } from "../../test/utils";

vi.mock("../../services/authService", () => ({
  loginRequest: vi.fn(),
  renewTokenRequest: vi.fn(),
}));

const response = { access_token: "abc", user: adminUser };

describe("casos de uso de autenticación", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("LoginUseCase delega en loginRequest", async () => {
    vi.mocked(loginRequest).mockResolvedValue(response);
    const dto = { email: "ADMIN", password: "Clave1234" };

    await expect(new LoginUseCase().execute(dto)).resolves.toEqual(response);
    expect(loginRequest).toHaveBeenCalledWith(dto);
  });

  it("LoginUseCase propaga los errores del servicio", async () => {
    vi.mocked(loginRequest).mockRejectedValue(new Error("401"));
    await expect(new LoginUseCase().execute({ email: "a", password: "b" })).rejects.toThrow("401");
  });

  it("RenewTokenUseCase delega en renewTokenRequest", async () => {
    vi.mocked(renewTokenRequest).mockResolvedValue(response);

    await expect(new RenewTokenUseCase().execute()).resolves.toEqual(response);
    expect(renewTokenRequest).toHaveBeenCalledOnce();
  });
});
