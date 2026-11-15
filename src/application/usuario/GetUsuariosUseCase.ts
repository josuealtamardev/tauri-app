import { getUsuariosRequest } from "../../services/usuarioService";
import type { Usuario } from "../../types/usuario";

export class GetUsuariosUseCase {
  async execute(): Promise<Usuario[]> {
    return await getUsuariosRequest();
  }
}
