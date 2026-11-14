use std::sync::Arc;

use crate::domain::error::AppError;
use crate::domain::perfiles::entity::Perfil;
use crate::domain::perfiles::repository::PerfilRepository;

pub struct GetAllPerfilesUseCase {
    perfil_repository: Arc<dyn PerfilRepository>,
}

impl GetAllPerfilesUseCase {
    pub fn new(perfil_repository: Arc<dyn PerfilRepository>) -> Self {
        Self { perfil_repository }
    }

    pub async fn execute(&self) -> Result<Vec<Perfil>, AppError> {
        Ok(self.perfil_repository.find_all().await?)
    }
}
