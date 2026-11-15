import { deletePermisoRequest } from "../../services/permisoService";


export class DeletePermisoUseCase {
  async execute(id: number): Promise<void> {
    return await deletePermisoRequest(id);
  }
}
