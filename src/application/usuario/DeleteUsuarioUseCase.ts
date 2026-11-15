import { deleteUsuarioRequest } from "../../services/usuarioService";


export class DeleteUsuarioUseCase {
  async execute(id: number): Promise<void> {
    return await deleteUsuarioRequest(id);
  }
}
