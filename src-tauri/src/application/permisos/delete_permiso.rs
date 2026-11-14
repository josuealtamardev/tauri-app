use std::sync::Arc;

use crate::domain::error::AppError;
use crate::domain::permisos::repository::PermisoRepository;

pub struct DeletePermisoUseCase {
    permiso_repository: Arc<dyn PermisoRepository>,
}

impl DeletePermisoUseCase {
    pub fn new(permiso_repository: Arc<dyn PermisoRepository>) -> Self {
        Self { permiso_repository }
    }

    pub async fn execute(&self, id: i64) -> Result<(), AppError> {
        let permiso = self
            .permiso_repository
            .find_by_id(id)
            .await?
            .ok_or_else(|| AppError::NotFound("El permiso no existe".to_string()))?;

        if permiso.nombre == "administrador" {
            return Err(AppError::Validation("El permiso 'administrador' no puede eliminarse".to_string()));
        }

        self.permiso_repository.delete(id).await?;
        Ok(())
    }
}
