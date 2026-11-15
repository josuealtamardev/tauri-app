import { useCallback } from "react";
import { useDispatch, useSelector } from "react-redux";
import type { RootState } from "../store";
import { perfilActions } from "../store/slices/perfilSlice";
import {
  CreatePerfilUseCase,
  DeletePerfilUseCase,
  GetPerfilByIdUseCase,
  GetPerfilesUseCase,
  SetPerfilPermisosUseCase,
  UpdatePerfilUseCase,
} from "../application/perfil";
import type { Perfil, PerfilFormValues, PerfilPermiso } from "../types/perfil";
import { getErrorMessage } from "../utils/getErrorMessage";
import { confirmDelete, showError } from "../utils/alerts";
import { toast } from "../utils/toast";

export const usePerfiles = () => {
  const dispatch = useDispatch();
  const { items: perfiles, loading, error } = useSelector((state: RootState) => state.perfil);

  const fetchPerfiles = useCallback(async () => {
    dispatch(perfilActions.onLoading());
    try {
      dispatch(perfilActions.onSetItems(await new GetPerfilesUseCase().execute()));
    } catch (err) {
      dispatch(perfilActions.onError(getErrorMessage(err)));
    }
  }, [dispatch]);

  /** Lee un perfil por id, con sus permisos (para editar). Lanza el error si falla. */
  const getPerfil = useCallback((id: number) => new GetPerfilByIdUseCase().execute(id), []);

  /** `permisos` solo se envía si el usuario es administrador. */
  const createPerfil = async (values: PerfilFormValues, permisos?: PerfilPermiso[]): Promise<boolean> => {
    try {
      const body = permisos ? { ...values, permisos } : values;
      dispatch(perfilActions.onUpsert(await new CreatePerfilUseCase().execute(body)));
      toast.success("Perfil creado");
      return true;
    } catch (err) {
      showError("No se pudo crear el perfil", getErrorMessage(err));
      return false;
    }
  };

  /** Actualiza el perfil y, si se indican `permisos` (solo administradores), también sus permisos. */
  const updatePerfil = async (id: number, values: PerfilFormValues, permisos?: PerfilPermiso[]): Promise<boolean> => {
    try {
      let perfil = await new UpdatePerfilUseCase().execute(id, values);
      if (permisos) {
        perfil = await new SetPerfilPermisosUseCase().execute(id, permisos);
      }
      dispatch(perfilActions.onUpsert(perfil));
      toast.success("Perfil actualizado");
      return true;
    } catch (err) {
      showError("No se pudo actualizar el perfil", getErrorMessage(err));
      return false;
    }
  };

  const removePerfil = async (perfil: Perfil): Promise<void> => {
    const ok = await confirmDelete("¿Eliminar perfil?", `Los usuarios con el perfil «${perfil.nombre}» lo perderán.`);
    if (!ok) return;
    try {
      await new DeletePerfilUseCase().execute(perfil.id);
      dispatch(perfilActions.onRemove(perfil.id));
      toast.success("Perfil eliminado");
    } catch (err) {
      showError("No se pudo eliminar el perfil", getErrorMessage(err));
    }
  };

  return { perfiles, loading, error, fetchPerfiles, getPerfil, createPerfil, updatePerfil, removePerfil };
};
