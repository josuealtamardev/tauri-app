use std::sync::Arc;

use crate::domain::error::AppError;
use crate::domain::permisos::entity::Permiso;
use crate::domain::permisos::repository::PermisoRepository;
use crate::domain::time;

pub struct UpdatePermisoUseCase {
    permiso_repository: Arc<dyn PermisoRepository>,
}

impl UpdatePermisoUseCase {
    pub fn new(permiso_repository: Arc<dyn PermisoRepository>) -> Self {
        Self { permiso_repository }
    }

    pub async fn execute(&self, id: i64, datos: Permiso) -> Result<Permiso, AppError> {
        let mut permiso = self
            .permiso_repository
            .find_by_id(id)
            .await?
            .ok_or_else(|| AppError::NotFound("El permiso no existe".to_string()))?;

        let nombre = datos.nombre.trim().to_string();
        if nombre.is_empty() {
            return Err(AppError::Validation("El nombre del permiso es requerido".to_string()));
        }

        if nombre != permiso.nombre {
            if permiso.nombre == "administrador" {
                return Err(AppError::Validation("El permiso 'administrador' no puede renombrarse".to_string()));
            }
            if self.permiso_repository.find_by_nombre(&nombre).await?.is_some() {
                return Err(AppError::Conflict("El nombre de este permiso ya se encuentra registrado".to_string()));
            }
        }

        permiso.nombre = nombre;
        permiso.descripcion = datos.descripcion;
        permiso.updated_at = Some(time::now());

        Ok(self.permiso_repository.update(permiso).await?)
    }
}
