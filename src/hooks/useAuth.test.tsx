import type { ReactNode } from "react";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { renderHook, act } from "@testing-library/react";
import { Provider } from "react-redux";
import { MemoryRouter } from "react-router-dom";
import { AxiosError } from "axios";
import type { AxiosResponse, InternalAxiosRequestConfig } from "axios";

import { useAuth } from "./useAuth";
import { createStore } from "../store";
import { LoginUseCase, RenewTokenUseCase } from "../application/auth";
import { adminUser, loggedInState } from "../test/utils";
import type { RootState } from "../store";

const mockNavigate = vi.fn();
vi.mock("react-router-dom", async (importOriginal) => ({
  ...(await importOriginal<typeof import("react-router-dom")>()),
  useNavigate: () => mockNavigate,
}));

vi.mock("../application/auth", () => ({
  LoginUseCase: vi.fn(),
  RenewTokenUseCase: vi.fn(),
}));

const response = { access_token: "nuevo-token", user: adminUser };

const mockLogin = (impl: () => Promise<unknown>) =>
  vi.mocked(LoginUseCase).mockImplementation(function () {
    return { execute: vi.fn(impl) } as unknown as LoginUseCase;
  });
const mockRenew = (impl: () => Promise<unknown>) =>
  vi.mocked(RenewTokenUseCase).mockImplementation(function () {
    return { execute: vi.fn(impl) } as unknown as RenewTokenUseCase;
  });

const setup = (preloadedState?: Partial<RootState>) => {
  const store = createStore(preloadedState);
  const wrapper = ({ children }: { children: ReactNode }) => (
    <Provider store={store}>
      <MemoryRouter>{children}</MemoryRouter>
    </Provider>
  );
  return { store, ...renderHook(() => useAuth(), { wrapper }) };
};

describe("useAuth", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("startLogin", () => {
    it("guarda el token, inicia sesión y navega a la bienvenida", async () => {
      mockLogin(async () => response);
      const { result, store } = setup();

      await act(async () => {
        await result.current.startLogin({ email: "ADMIN", password: "Clave1234" });
      });

      expect(localStorage.getItem("access_token")).toBe("nuevo-token");
      expect(store.getState().auth).toMatchObject({
        isLoggedIn: true,
        token: "nuevo-token",
        id: "1",
        user: adminUser,
      });
      expect(mockNavigate).toHaveBeenCalledWith("/");
    });

    it("con credenciales incorrectas guarda el error para mostrarlo en el formulario", async () => {
      const apiError = new AxiosError("fallo", "ERR_BAD_REQUEST", undefined, undefined, {
        data: { error: "Credenciales incorrectas" },
        status: 401,
        statusText: "",
        headers: {},
        config: {} as InternalAxiosRequestConfig,
      } as AxiosResponse);
      mockLogin(async () => {
        throw apiError;
      });
      const { result, store } = setup();

      await act(async () => {
        await result.current.startLogin({ email: "ADMIN", password: "mala" });
      });

      expect(store.getState().auth.error).toBe("Credenciales incorrectas");
      expect(store.getState().auth.isLoggedIn).toBe(false);
      expect(localStorage.getItem("access_token")).toBeNull();
      expect(mockNavigate).not.toHaveBeenCalled();
    });
  });

  describe("startRenewToken", () => {
    it("sin token guardado cierra la verificación sin llamar al servidor", async () => {
      const { result, store } = setup();

      await act(async () => {
        await result.current.startRenewToken();
      });

      expect(RenewTokenUseCase).not.toHaveBeenCalled();
      expect(store.getState().auth).toMatchObject({ isLoggedIn: false, checking: false });
    });

    it("con token válido restablece la sesión y rota el token", async () => {
      localStorage.setItem("access_token", "viejo");
      mockRenew(async () => response);
      const { result, store } = setup();

      await act(async () => {
        await result.current.startRenewToken();
      });

      expect(localStorage.getItem("access_token")).toBe("nuevo-token");
      expect(store.getState().auth).toMatchObject({ isLoggedIn: true, user: adminUser, checking: false });
    });

    it("con token inválido borra el token y cierra la sesión sin mostrar error", async () => {
      localStorage.setItem("access_token", "vencido");
      mockRenew(async () => {
        throw new Error("Sesión expirada");
      });
      const { result, store } = setup();

      await act(async () => {
        await result.current.startRenewToken();
      });

      expect(localStorage.getItem("access_token")).toBeNull();
      expect(store.getState().auth).toMatchObject({ isLoggedIn: false, error: null, checking: false });
    });
  });

  describe("clearError", () => {
    it("borra el error guardado", async () => {
      mockLogin(async () => {
        throw new Error("Credenciales incorrectas");
      });
      const { result, store } = setup();

      await act(async () => {
        await result.current.startLogin({ email: "ADMIN", password: "mala" });
      });
      expect(store.getState().auth.error).toBe("Credenciales incorrectas");

      act(() => {
        result.current.clearError();
      });
      expect(store.getState().auth.error).toBeNull();
    });

    it("un nuevo intento de inicio de sesión limpia el error anterior", async () => {
      mockLogin(async () => response);
      const { result, store } = setup({
        auth: { ...loggedInState().auth!, isLoggedIn: false, user: null, error: "Error previo" },
      });

      await act(async () => {
        await result.current.startLogin({ email: "ADMIN", password: "Clave1234" });
      });

      expect(store.getState().auth.error).toBeNull();
    });
  });

  describe("startLogout", () => {
    it("limpia la sesión y vuelve al inicio de sesión", () => {
      localStorage.setItem("access_token", "abc");
      const { result, store } = setup(loggedInState());

      act(() => {
        result.current.startLogout();
      });

      expect(localStorage.getItem("access_token")).toBeNull();
      expect(store.getState().auth).toMatchObject({ isLoggedIn: false, user: null, token: undefined });
      expect(mockNavigate).toHaveBeenCalledWith("/signin");
    });
  });
});
