import type { ReactElement } from "react";
import { render } from "@testing-library/react";
import { Provider } from "react-redux";
import { MemoryRouter } from "react-router-dom";
import { HelmetProvider } from "react-helmet-async";
import { createStore } from "../store";
import type { RootState } from "../store";
import type { User } from "../types/auth/User";
import type { Perfil, PerfilPermiso } from "../types/perfil";

type Flags = Partial<Pick<PerfilPermiso, "is_read" | "is_create" | "is_update" | "is_delete">>;

/** Perfil de prueba con permisos por módulo: `perfilConPermisos("gerente", { usuarios: { is_read: true } })`. */
export const perfilConPermisos = (nombre: string, permisos: Record<string, Flags>, id = 1): Perfil => ({
  id,
  nombre,
  permisos: Object.entries(permisos).map(([modulo, flags], i) => ({
    permiso_id: i + 1,
    permiso_nombre: modulo,
    is_read: false,
    is_create: false,
    is_update: false,
    is_delete: false,
    ...flags,
  })),
});

const TODO = { is_read: true, is_create: true, is_update: true, is_delete: true };

/** Administrador: tiene el permiso «administrador» (acceso total). */
export const adminUser: User = {
  id: 1,
  usuario: "ADMIN",
  name: "ana",
  apellido_paterno: "garcia",
  apellido_materno: "lopez",
  email: "ana@example.com",
  is_activo: true,
  perfiles: [perfilConPermisos("administrador", { administrador: TODO, usuarios: TODO, perfiles: TODO, permisos: TODO })],
};

/** Gerente: solo puede ver y editar usuarios; no ve perfiles ni permisos. */
export const gerenteUser: User = {
  ...adminUser,
  id: 2,
  usuario: "GERENTE",
  name: "Ger",
  perfiles: [perfilConPermisos("gerente", { usuarios: { is_read: true, is_update: true } }, 2)],
};

/** Usuario con sesión pero sin ningún permiso. */
export const sinPermisosUser: User = {
  ...adminUser,
  id: 3,
  usuario: "SINPERMISOS",
  name: "Sin",
  perfiles: [{ id: 3, nombre: "invitado", permisos: [] }],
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
