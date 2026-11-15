use tauri::State;
use std::sync::Arc;
use crate::domain::auth::access::{Action, MODULO_USUARIOS};
use crate::domain::users::entity::{NewUser, User};
use crate::application::users::create_user::CreateUserUseCase;
use crate::domain::users::repository::UserRepository;
use crate::domain::perfiles::repository::PerfilRepository;
use crate::domain::services::password_service::PasswordService;
use crate::domain::services::token_service::TokenService;
use crate::presentation::guards::authenticate;

/// Crear usuarios requiere sesión y permiso de creación en el módulo `usuarios` (o ser administrador).
#[tauri::command]
pub async fn register_user_command(
    user_data: NewUser,
    authorization: String,
    repo_state: State<'_, Arc<dyn UserRepository>>,
    perfil_state: State<'_, Arc<dyn PerfilRepository>>,
    password_state: State<'_, Arc<dyn PasswordService>>,
    token_state: State<'_, Arc<dyn TokenService>>,
) -> Result<User, String> {
    let users = repo_state.inner().clone();
    let access = authenticate(&authorization, &users, token_state.inner())
        .await
        .map_err(|e| e.to_string())?;

    if !access.can(MODULO_USUARIOS, Action::Create) {
        return Err("No tienes permiso para crear usuarios".to_string());
    }

    CreateUserUseCase::new(users, perfil_state.inner().clone(), password_state.inner().clone())
        .execute(user_data, &access)
        .await
        .map_err(|e| e.to_string())
}
