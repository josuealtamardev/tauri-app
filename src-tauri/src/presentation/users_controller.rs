use tauri::State;
use std::sync::Arc;
use crate::domain::users::entity::{NewUser, User};
use crate::application::users::create_user::CreateUserUseCase;
use crate::domain::users::repository::UserRepository;
use crate::domain::perfiles::repository::PerfilRepository;
use crate::domain::services::password_service::PasswordService;

#[tauri::command]
pub async fn register_user_command(
    user_data: NewUser,
    repo_state: State<'_, Arc<dyn UserRepository>>,
    perfil_state: State<'_, Arc<dyn PerfilRepository>>,
    password_state: State<'_, Arc<dyn PasswordService>>,
) -> Result<User, String> {
    let use_case = CreateUserUseCase::new(
        repo_state.inner().clone(),
        perfil_state.inner().clone(),
        password_state.inner().clone(),
    );

    use_case.execute(user_data).await.map_err(|e| e.to_string())
}
