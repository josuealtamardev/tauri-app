import { getPermisosRequest } from "../../services/permisoService";
import type { Permiso } from "../../types/permiso";

export class GetPermisosUseCase {
  async execute(): Promise<Permiso[]> {
    return await getPermisosRequest();
  }
}
