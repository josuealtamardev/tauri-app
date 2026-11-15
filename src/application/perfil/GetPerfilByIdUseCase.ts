import { getPerfilByIdRequest } from "../../services/perfilService";
import type { Perfil } from "../../types/perfil";

export class GetPerfilByIdUseCase {
  async execute(id: number): Promise<Perfil> {
    return await getPerfilByIdRequest(id);
  }
}
