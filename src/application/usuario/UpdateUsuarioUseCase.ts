import { updateUsuarioRequest } from "../../services/usuarioService";
import type { Usuario, UsuarioUpdateDto } from "../../types/usuario";

export class UpdateUsuarioUseCase {
  async execute(id: number, data: UsuarioUpdateDto): Promise<Usuario> {
    return await updateUsuarioRequest(id, data);
  }
}
