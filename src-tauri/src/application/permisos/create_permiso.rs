use std::sync::Arc;

use crate::domain::error::AppError;
use crate::domain::permisos::entity::Permiso;
use crate::domain::permisos::repository::PermisoRepository;
use crate::domain::time;

pub struct CreatePermisoUseCase {
    permiso_repository: Arc<dyn PermisoRepository>,
}

impl CreatePermisoUseCase {
    pub fn new(permiso_repository: Arc<dyn PermisoRepository>) -> Self {
        Self { permiso_repository }
    }

    pub async fn execute(&self, mut permiso: Permiso) -> Result<Permiso, AppError> {
        permiso.nombre = permiso.nombre.trim().to_string();
        if permiso.nombre.is_empty() {
            return Err(AppError::Validation("El nombre del permiso es requerido".to_string()));
        }

        if self.permiso_repository.find_by_nombre(&permiso.nombre).await?.is_some() {
            return Err(AppError::Conflict("El nombre de este permiso ya se encuentra registrado".to_string()));
        }

        let now = time::now();
        permiso.id = None;
        permiso.created_at = Some(now.clone());
        permiso.updated_at = Some(now);

        Ok(self.permiso_repository.create(permiso).await?)
    }
}
