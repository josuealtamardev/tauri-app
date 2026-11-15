import { updatePerfilRequest } from "../../services/perfilService";
import type { Perfil, PerfilFormValues } from "../../types/perfil";

export class UpdatePerfilUseCase {
  async execute(id: number, data: PerfilFormValues): Promise<Perfil> {
    return await updatePerfilRequest(id, data);
  }
}
