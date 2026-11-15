import { deletePerfilRequest } from "../../services/perfilService";


export class DeletePerfilUseCase {
  async execute(id: number): Promise<void> {
    return await deletePerfilRequest(id);
  }
}
