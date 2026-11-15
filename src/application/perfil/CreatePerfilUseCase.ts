import { createPerfilRequest } from "../../services/perfilService";
import type { Perfil, PerfilFormValues, PerfilPermiso } from "../../types/perfil";

export class CreatePerfilUseCase {
  async execute(data: PerfilFormValues & { permisos?: PerfilPermiso[] }): Promise<Perfil> {
    return await createPerfilRequest(data);
  }
}
