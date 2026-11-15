import { createUsuarioRequest } from "../../services/usuarioService";
import type { Usuario, UsuarioCreateDto } from "../../types/usuario";

export class CreateUsuarioUseCase {
  async execute(data: UsuarioCreateDto): Promise<Usuario> {
    return await createUsuarioRequest(data);
  }
}
