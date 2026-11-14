use tauri::State;
use std::sync::Arc;
use crate::application::auth::login_user::LoginUserUseCase;
use crate::application::auth::renew_token::RenewTokenUseCase;

use crate::domain::users::repository::UserRepository;
use crate::domain::services::password_service::PasswordService;
use crate::domain::auth::response::LoginResponse;
use crate::domain::services::token_service::TokenService;

use crate::presentation::guards::auth_guard;

/// `email` acepta el correo electrónico o el nombre de usuario.
#[tauri::command]
pub async fn login_user_command(
    email: String,
    password: String,
    repo_state: State<'_, Arc<dyn UserRepository>>,
    password_state: State<'_, Arc<dyn PasswordService>>,
    token_state: State<'_, Arc<dyn TokenService>>,
) -> Result<LoginResponse, String> {
    let use_case = LoginUserUseCase::new(
        repo_state.inner().clone(),
        password_state.inner().clone(),
        token_state.inner().clone(),
    );
    use_case.execute(&email, &password).await
}

#[tauri::command]
pub async fn renew_token_command(
    authorization: String,
    repo_state: State<'_, Arc<dyn UserRepository>>,
    token_state: State<'_, Arc<dyn TokenService>>,
) -> Result<LoginResponse, String> {
    let token_service = token_state.inner().clone();
    let user_id = auth_guard(&authorization, &token_service)?;

    let use_case = RenewTokenUseCase::new(repo_state.inner().clone(), token_service);
    use_case.execute(user_id).await
}
