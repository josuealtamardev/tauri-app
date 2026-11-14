use std::sync::Arc;

use crate::domain::error::AppError;
use crate::domain::perfiles::repository::PerfilRepository;

pub struct DeletePerfilUseCase {
    perfil_repository: Arc<dyn PerfilRepository>,
}

impl DeletePerfilUseCase {
    pub fn new(perfil_repository: Arc<dyn PerfilRepository>) -> Self {
        Self { perfil_repository }
    }

    pub async fn execute(&self, id: i64) -> Result<(), AppError> {
        let perfil = self
            .perfil_repository
            .find_by_id(id)
            .await?
            .ok_or_else(|| AppError::NotFound("El perfil no existe".to_string()))?;

        if perfil.nombre == "administrador" {
            return Err(AppError::Validation("El perfil 'administrador' no puede eliminarse".to_string()));
        }

        self.perfil_repository.delete(id).await?;
        Ok(())
    }
}
