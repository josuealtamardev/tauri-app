use std::sync::Arc;

use crate::domain::auth::access::Access;
use crate::domain::error::AppError;
use crate::domain::users::repository::UserRepository;

pub struct DeleteUserUseCase {
    user_repository: Arc<dyn UserRepository>,
}

impl DeleteUserUseCase {
    pub fn new(user_repository: Arc<dyn UserRepository>) -> Self {
        Self { user_repository }
    }

    /// `actor` es el usuario autenticado: no puede eliminarse a sí mismo,
    /// y solo un administrador puede eliminar a otro administrador.
    pub async fn execute(&self, id: i64, actor: &Access) -> Result<(), AppError> {
        if id == actor.user_id {
            return Err(AppError::Validation("No puedes eliminar tu propio usuario".to_string()));
        }

        let target = self
            .user_repository
            .find_by_id(id)
            .await?
            .ok_or_else(|| AppError::NotFound("El usuario no existe".to_string()))?;

        if Access::from_user(&target).is_admin() {
            actor.require_admin("Solo un administrador puede eliminar a otro administrador")?;
        }

        self.user_repository.delete(id).await?;
        Ok(())
    }
}
