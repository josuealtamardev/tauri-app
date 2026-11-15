import { useDispatch, useSelector } from "react-redux";
import { useCallback } from "react";
import { useNavigate } from "react-router-dom";
import type { RootState } from "../store";
import { onLogin, onLogout, onSetError } from "../store/slices/authSlice";
import { LoginUseCase, RenewTokenUseCase } from "../application/auth";
import type { LoginDto } from "../types/auth";
import { getErrorMessage } from "../utils/getErrorMessage";

import Swal from "sweetalert2";

const TOKEN_KEY = "access_token";

export const useAuth = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { id, token, user, isLoggedIn, checking, error } = useSelector(
    (state: RootState) => state.auth
  );

  const startLogin = async (datos: LoginDto) => {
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
      const errorMsg = getErrorMessage(err);
      dispatch(onSetError(errorMsg));
      Swal.fire({
        icon: "error",
        title: "Oops...",
        text: errorMsg,
      });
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
    } catch (err: unknown) {
      localStorage.removeItem(TOKEN_KEY);
      dispatch(onSetError(getErrorMessage(err, "Error renovando token")));
    }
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
  };
};
