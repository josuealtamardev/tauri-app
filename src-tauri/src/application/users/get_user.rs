use std::sync::Arc;

use crate::domain::error::AppError;
use crate::domain::users::entity::User;
use crate::domain::users::repository::UserRepository;

pub struct GetUserUseCase {
    user_repository: Arc<dyn UserRepository>,
}

impl GetUserUseCase {
    pub fn new(user_repository: Arc<dyn UserRepository>) -> Self {
        Self { user_repository }
    }

    pub async fn execute(&self, id: i64) -> Result<User, AppError> {
        self.user_repository
            .find_by_id(id)
            .await?
            .ok_or_else(|| AppError::NotFound("El usuario no existe".to_string()))
    }
}
