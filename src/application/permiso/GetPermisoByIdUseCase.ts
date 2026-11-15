import { getPermisoByIdRequest } from "../../services/permisoService";
import type { Permiso } from "../../types/permiso";

export class GetPermisoByIdUseCase {
  async execute(id: number): Promise<Permiso> {
    return await getPermisoByIdRequest(id);
  }
}
