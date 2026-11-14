use std::sync::Arc;

use crate::domain::error::AppError;
use crate::domain::users::entity::User;
use crate::domain::users::repository::UserRepository;

pub struct GetAllUsersUseCase {
    user_repository: Arc<dyn UserRepository>,
}

impl GetAllUsersUseCase {
    pub fn new(user_repository: Arc<dyn UserRepository>) -> Self {
        Self { user_repository }
    }

    pub async fn execute(&self) -> Result<Vec<User>, AppError> {
        Ok(self.user_repository.find_all().await?)
    }
}
