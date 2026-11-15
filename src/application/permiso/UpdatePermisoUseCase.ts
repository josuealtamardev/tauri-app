import { updatePermisoRequest } from "../../services/permisoService";
import type { Permiso, PermisoFormValues } from "../../types/permiso";

export class UpdatePermisoUseCase {
  async execute(id: number, data: PermisoFormValues): Promise<Permiso> {
    return await updatePermisoRequest(id, data);
  }
}
