import { createPermisoRequest } from "../../services/permisoService";
import type { Permiso, PermisoFormValues } from "../../types/permiso";

export class CreatePermisoUseCase {
  async execute(data: PermisoFormValues): Promise<Permiso> {
    return await createPermisoRequest(data);
  }
}
