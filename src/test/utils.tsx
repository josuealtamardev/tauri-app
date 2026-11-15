import type { ReactElement } from "react";
import { render } from "@testing-library/react";
import { Provider } from "react-redux";
import { MemoryRouter } from "react-router-dom";
import { HelmetProvider } from "react-helmet-async";
import { createStore } from "../store";
import type { RootState } from "../store";
import type { User } from "../types/auth/User";

export const adminUser: User = {
  id: 1,
  usuario: "JOSUE",
  name: "josue",
  apellido_paterno: "perez",
  apellido_materno: "eulogio",
  email: "josue@test.com",
  is_activo: true,
  perfiles: [{ id: 1, nombre: "administrador" }],
};

export const gerenteUser: User = {
  ...adminUser,
  id: 2,
  usuario: "GERENTE",
  name: "Ger",
  perfiles: [{ id: 2, nombre: "gerente" }],
};

/** Estado de `auth` ya con sesión iniciada (o con los cambios que se indiquen). */
export const loggedInState = (overrides: Partial<RootState["auth"]> = {}): Partial<RootState> => ({
  auth: {
    id: "1",
    token: "token-123",
    user: adminUser,
    isLoggedIn: true,
    error: null,
    checking: false,
    ...overrides,
  },
});

/** Estado de `auth` sin sesión y ya verificado. */
export const loggedOutState = (): Partial<RootState> => ({
  auth: { id: undefined, token: undefined, user: null, isLoggedIn: false, error: null, checking: false },
});

interface Options {
  route?: string;
  preloadedState?: Partial<RootState>;
}

/** Renderiza con store de Redux aislado, router en memoria y Helmet. */
export function renderWithProviders(ui: ReactElement, { route = "/", preloadedState }: Options = {}) {
  const store = createStore(preloadedState);
  const utils = render(
    <HelmetProvider>
      <Provider store={store}>
        <MemoryRouter initialEntries={[route]}>{ui}</MemoryRouter>
      </Provider>
    </HelmetProvider>
  );
  return { store, ...utils };
}
