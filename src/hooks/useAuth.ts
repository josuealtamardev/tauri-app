import { useDispatch, useSelector } from "react-redux";
import { useCallback } from "react";
import { useNavigate } from "react-router-dom";
import type { RootState } from "../store";
import { onClearError, onLogin, onLogout, onSetError } from "../store/slices/authSlice";
import { LoginUseCase, RenewTokenUseCase } from "../application/auth";
import type { LoginDto } from "../types/auth";
import { getErrorMessage } from "../utils/getErrorMessage";

const TOKEN_KEY = "access_token";

export const useAuth = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { id, token, user, isLoggedIn, checking, error } = useSelector(
    (state: RootState) => state.auth
  );

  /** Inicia sesión. Si falla, el mensaje queda en `error` para mostrarlo en el formulario. */
  const startLogin = async (datos: LoginDto) => {
    dispatch(onClearError());
    try {
      const response = await new LoginUseCase().execute(datos);

      localStorage.setItem(TOKEN_KEY, response.access_token);
      dispatch(
        onLogin({
          id: response.user.id.toString(),
          token: response.access_token,
          user: response.user,
        })
      );
      navigate("/");
    } catch (err: unknown) {
      dispatch(onSetError(getErrorMessage(err)));
    }
  };

  const startRenewToken = useCallback(async () => {
    // Sin token guardado no hay sesión que renovar: se evita una petición que fallaría con 401.
    if (!localStorage.getItem(TOKEN_KEY)) {
      dispatch(onLogout());
      return;
    }

    try {
      const response = await new RenewTokenUseCase().execute();

      localStorage.setItem(TOKEN_KEY, response.access_token);
      dispatch(
        onLogin({
          id: response.user.id.toString(),
          token: response.access_token,
          user: response.user,
        })
      );
    } catch {
      // Token vencido o inválido: se vuelve al inicio de sesión sin mostrar un error al usuario.
      localStorage.removeItem(TOKEN_KEY);
      dispatch(onLogout());
    }
  }, [dispatch]);

  const clearError = useCallback(() => {
    dispatch(onClearError());
  }, [dispatch]);

  const startLogout = () => {
    localStorage.removeItem(TOKEN_KEY);
    dispatch(onLogout());
    navigate("/signin");
  };

  return {
    id,
    token,
    user,
    isLoggedIn,
    error,
    checking,

    startLogin,
    startRenewToken,
    startLogout,
    clearError,
  };
};
