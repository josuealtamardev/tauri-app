import { useCallback } from "react";
import { useDispatch, useSelector } from "react-redux";
import type { RootState } from "../store";
import { permisoActions } from "../store/slices/permisoSlice";
import {
  CreatePermisoUseCase,
  DeletePermisoUseCase,
  GetPermisoByIdUseCase,
  GetPermisosUseCase,
  UpdatePermisoUseCase,
} from "../application/permiso";
import type { Permiso, PermisoFormValues } from "../types/permiso";
import { getErrorMessage } from "../utils/getErrorMessage";
import { confirmDelete, showError } from "../utils/alerts";
import { toast } from "../utils/toast";

export const usePermisos = () => {
  const dispatch = useDispatch();
  const { items: permisos, loading, error } = useSelector((state: RootState) => state.permiso);

  const fetchPermisos = useCallback(async () => {
    dispatch(permisoActions.onLoading());
    try {
      dispatch(permisoActions.onSetItems(await new GetPermisosUseCase().execute()));
    } catch (err) {
      dispatch(permisoActions.onError(getErrorMessage(err)));
    }
  }, [dispatch]);

  /** Lee un permiso por id (para editar). Lanza el error si falla. */
  const getPermiso = useCallback((id: number) => new GetPermisoByIdUseCase().execute(id), []);

  const createPermiso = async (values: PermisoFormValues): Promise<boolean> => {
    try {
      dispatch(permisoActions.onUpsert(await new CreatePermisoUseCase().execute(values)));
      toast.success("Permiso creado");
      return true;
    } catch (err) {
      showError("No se pudo crear el permiso", getErrorMessage(err));
      return false;
    }
  };

  const updatePermiso = async (id: number, values: PermisoFormValues): Promise<boolean> => {
    try {
      dispatch(permisoActions.onUpsert(await new UpdatePermisoUseCase().execute(id, values)));
      toast.success("Permiso actualizado");
      return true;
    } catch (err) {
      showError("No se pudo actualizar el permiso", getErrorMessage(err));
      return false;
    }
  };

  const removePermiso = async (permiso: Permiso): Promise<void> => {
    const ok = await confirmDelete(
      "¿Eliminar permiso?",
      `Se eliminará «${permiso.nombre}» de todos los perfiles que lo tengan.`
    );
    if (!ok) return;
    try {
      await new DeletePermisoUseCase().execute(permiso.id);
      dispatch(permisoActions.onRemove(permiso.id));
      toast.success("Permiso eliminado");
    } catch (err) {
      showError("No se pudo eliminar el permiso", getErrorMessage(err));
    }
  };

  return { permisos, loading, error, fetchPermisos, getPermiso, createPermiso, updatePermiso, removePermiso };
};
