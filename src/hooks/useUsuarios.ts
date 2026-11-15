import { useCallback } from "react";
import { useDispatch, useSelector } from "react-redux";
import type { RootState } from "../store";
import { usuarioActions } from "../store/slices/usuarioSlice";
import {
  CreateUsuarioUseCase,
  DeleteUsuarioUseCase,
  GetUsuarioByIdUseCase,
  GetUsuariosUseCase,
  UpdateUsuarioUseCase,
} from "../application/usuario";
import type { Usuario, UsuarioCreateDto, UsuarioUpdateDto } from "../types/usuario";
import { getErrorMessage } from "../utils/getErrorMessage";
import { confirmAction, showError, showToast } from "../utils/alerts";
import { formatFullName } from "../utils/formatters";

export const useUsuarios = () => {
  const dispatch = useDispatch();
  const { items: usuarios, loading, error } = useSelector((state: RootState) => state.usuario);

  const fetchUsuarios = useCallback(async () => {
    dispatch(usuarioActions.onLoading());
    try {
      dispatch(usuarioActions.onSetItems(await new GetUsuariosUseCase().execute()));
    } catch (err) {
      dispatch(usuarioActions.onError(getErrorMessage(err)));
    }
  }, [dispatch]);

  /** Lee un usuario por id (para editar). Lanza el error si falla. */
  const getUsuario = useCallback((id: number) => new GetUsuarioByIdUseCase().execute(id), []);

  const createUsuario = async (data: UsuarioCreateDto): Promise<boolean> => {
    try {
      dispatch(usuarioActions.onUpsert(await new CreateUsuarioUseCase().execute(data)));
      showToast("Usuario creado");
      return true;
    } catch (err) {
      showError("No se pudo crear el usuario", getErrorMessage(err));
      return false;
    }
  };

  const updateUsuario = async (id: number, data: UsuarioUpdateDto): Promise<boolean> => {
    try {
      dispatch(usuarioActions.onUpsert(await new UpdateUsuarioUseCase().execute(id, data)));
      showToast("Usuario actualizado");
      return true;
    } catch (err) {
      showError("No se pudo actualizar el usuario", getErrorMessage(err));
      return false;
    }
  };

  const removeUsuario = async (usuario: Usuario): Promise<void> => {
    const ok = await confirmAction(
      "¿Eliminar usuario?",
      `Se eliminará a ${formatFullName(usuario)} (${usuario.usuario}).`
    );
    if (!ok) return;
    try {
      await new DeleteUsuarioUseCase().execute(usuario.id);
      dispatch(usuarioActions.onRemove(usuario.id));
      showToast("Usuario eliminado");
    } catch (err) {
      showError("No se pudo eliminar el usuario", getErrorMessage(err));
    }
  };

  return { usuarios, loading, error, fetchUsuarios, getUsuario, createUsuario, updateUsuario, removeUsuario };
};
