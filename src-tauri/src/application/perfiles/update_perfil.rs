use std::sync::Arc;

use crate::domain::error::AppError;
use crate::domain::perfiles::entity::Perfil;
use crate::domain::perfiles::repository::PerfilRepository;
use crate::domain::time;

pub struct UpdatePerfilUseCase {
    perfil_repository: Arc<dyn PerfilRepository>,
}

impl UpdatePerfilUseCase {
    pub fn new(perfil_repository: Arc<dyn PerfilRepository>) -> Self {
        Self { perfil_repository }
    }

    /// Actualiza nombre y descripción. Los permisos se gestionan con `SetPerfilPermisosUseCase`.
    pub async fn execute(&self, id: i64, datos: Perfil) -> Result<Perfil, AppError> {
        let mut perfil = self
            .perfil_repository
            .find_by_id(id)
            .await?
            .ok_or_else(|| AppError::NotFound("El perfil no existe".to_string()))?;

        let nombre = datos.nombre.trim().to_string();
        if nombre.is_empty() {
            return Err(AppError::Validation("El nombre del perfil es requerido".to_string()));
        }

        if nombre != perfil.nombre {
            if perfil.nombre == "administrador" {
                return Err(AppError::Validation("El perfil 'administrador' no puede renombrarse".to_string()));
            }
            if self.perfil_repository.find_by_nombre(&nombre).await?.is_some() {
                return Err(AppError::Conflict("El nombre de este perfil ya se encuentra registrado".to_string()));
            }
        }

        perfil.nombre = nombre;
        perfil.descripcion = datos.descripcion;
        perfil.updated_at = Some(time::now());

        Ok(self.perfil_repository.update(perfil).await?)
    }
}
