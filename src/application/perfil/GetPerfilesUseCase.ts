import { getPerfilesRequest } from "../../services/perfilService";
import type { Perfil } from "../../types/perfil";

export class GetPerfilesUseCase {
  async execute(): Promise<Perfil[]> {
    return await getPerfilesRequest();
  }
}
