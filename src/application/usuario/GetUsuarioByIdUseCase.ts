import { getUsuarioByIdRequest } from "../../services/usuarioService";
import type { Usuario } from "../../types/usuario";

export class GetUsuarioByIdUseCase {
  async execute(id: number): Promise<Usuario> {
    return await getUsuarioByIdRequest(id);
  }
}
