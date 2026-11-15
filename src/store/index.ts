import { combineReducers, configureStore } from "@reduxjs/toolkit";
import authReducer from "./slices/authSlice";
import permisoReducer from "./slices/permisoSlice";
import perfilReducer from "./slices/perfilSlice";
import usuarioReducer from "./slices/usuarioSlice";

const rootReducer = combineReducers({
  auth: authReducer,
  permiso: permisoReducer,
  perfil: perfilReducer,
  usuario: usuarioReducer,
});

export type RootState = ReturnType<typeof rootReducer>;

// Fábrica del store: permite crear uno aislado (con estado inicial) en las pruebas.
export const createStore = (preloadedState?: Partial<RootState>) =>
  configureStore({ reducer: rootReducer, preloadedState });

export const store = createStore();

export type AppDispatch = typeof store.dispatch;
