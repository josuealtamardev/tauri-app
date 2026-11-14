use std::sync::Arc;

use crate::domain::error::AppError;
use crate::domain::users::repository::UserRepository;

pub struct DeleteUserUseCase {
    user_repository: Arc<dyn UserRepository>,
}

impl DeleteUserUseCase {
    pub fn new(user_repository: Arc<dyn UserRepository>) -> Self {
        Self { user_repository }
    }

    /// `requester_id` es el usuario autenticado: no puede eliminarse a sí mismo.
    pub async fn execute(&self, id: i64, requester_id: i64) -> Result<(), AppError> {
        if id == requester_id {
            return Err(AppError::Validation("No puedes eliminar tu propio usuario".to_string()));
        }

        if !self.user_repository.delete(id).await? {
            return Err(AppError::NotFound("El usuario no existe".to_string()));
        }
        Ok(())
    }
}
