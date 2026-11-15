import { setPerfilPermisosRequest } from "../../services/perfilService";
import type { Perfil, PerfilPermiso } from "../../types/perfil";

export class SetPerfilPermisosUseCase {
  async execute(id: number, permisos: PerfilPermiso[]): Promise<Perfil> {
    return await setPerfilPermisosRequest(id, permisos);
  }
}
