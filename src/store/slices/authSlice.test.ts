import { describe, it, expect } from "vitest";
import reducer, { onClearError, onLogin, onLogout, onSetError } from "./authSlice";
import { adminUser } from "../../test/utils";

describe("authSlice", () => {
  it("empieza verificando la sesión (checking) y sin usuario", () => {
    const state = reducer(undefined, { type: "@@INIT" });
    expect(state).toMatchObject({ user: null, isLoggedIn: false, checking: true, token: undefined });
  });

  it("onLogin guarda la sesión y termina la verificación", () => {
    const state = reducer(undefined, onLogin({ id: "1", token: "abc", user: adminUser }));
    expect(state).toMatchObject({
      id: "1",
      token: "abc",
      user: adminUser,
      isLoggedIn: true,
      checking: false,
    });
  });

  it("onLogout limpia la sesión", () => {
    const logged = reducer(undefined, onLogin({ id: "1", token: "abc", user: adminUser }));
    const state = reducer(logged, onLogout());
    expect(state).toMatchObject({ id: undefined, token: undefined, user: null, isLoggedIn: false, checking: false });
  });

  it("onSetError guarda el mensaje y deja la sesión cerrada", () => {
    const logged = reducer(undefined, onLogin({ id: "1", token: "abc", user: adminUser }));
    const state = reducer(logged, onSetError("Sesión expirada"));
    expect(state).toMatchObject({ error: "Sesión expirada", isLoggedIn: false, checking: false });
  });

  it("onClearError borra el mensaje sin tocar lo demás", () => {
    const conError = reducer(undefined, onSetError("Credenciales incorrectas"));
    const state = reducer(conError, onClearError());
    expect(state.error).toBeNull();
    expect(state.checking).toBe(false);
  });
});
