use std::sync::Arc;

use crate::domain::error::AppError;
use crate::domain::permisos::entity::Permiso;
use crate::domain::permisos::repository::PermisoRepository;

pub struct GetPermisoUseCase {
    permiso_repository: Arc<dyn PermisoRepository>,
}

impl GetPermisoUseCase {
    pub fn new(permiso_repository: Arc<dyn PermisoRepository>) -> Self {
        Self { permiso_repository }
    }

    pub async fn execute(&self, id: i64) -> Result<Permiso, AppError> {
        self.permiso_repository
            .find_by_id(id)
            .await?
            .ok_or_else(|| AppError::NotFound("El permiso no existe".to_string()))
    }
}
