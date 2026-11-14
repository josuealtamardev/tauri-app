use std::sync::Arc;

use crate::domain::error::AppError;
use crate::domain::perfiles::entity::Perfil;
use crate::domain::perfiles::repository::PerfilRepository;

pub struct GetPerfilUseCase {
    perfil_repository: Arc<dyn PerfilRepository>,
}

impl GetPerfilUseCase {
    pub fn new(perfil_repository: Arc<dyn PerfilRepository>) -> Self {
        Self { perfil_repository }
    }

    pub async fn execute(&self, id: i64) -> Result<Perfil, AppError> {
        self.perfil_repository
            .find_by_id(id)
            .await?
            .ok_or_else(|| AppError::NotFound("El perfil no existe".to_string()))
    }
}
