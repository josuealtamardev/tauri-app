use std::sync::Arc;

use crate::domain::error::AppError;
use crate::domain::permisos::entity::Permiso;
use crate::domain::permisos::repository::PermisoRepository;

pub struct GetAllPermisosUseCase {
    permiso_repository: Arc<dyn PermisoRepository>,
}

impl GetAllPermisosUseCase {
    pub fn new(permiso_repository: Arc<dyn PermisoRepository>) -> Self {
        Self { permiso_repository }
    }

    pub async fn execute(&self) -> Result<Vec<Permiso>, AppError> {
        Ok(self.permiso_repository.find_all().await?)
    }
}
