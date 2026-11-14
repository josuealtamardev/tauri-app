pub mod domain;
pub mod application;
pub mod infrastructure;
pub mod presentation;

use std::sync::{Arc, Mutex};
use tauri::Manager;

use crate::domain::perfiles::repository::PerfilRepository;
use crate::domain::services::password_service::PasswordService;
use crate::domain::services::token_service::TokenService;
use crate::domain::users::repository::UserRepository;

use crate::infrastructure::config;
use crate::infrastructure::database::connection::open_connection;
use crate::infrastructure::database::schema::bootstrap;
use crate::infrastructure::database::sqlite_perfil_repository::SqlitePerfilRepository;
use crate::infrastructure::database::sqlite_user_repository::SqliteUserRepository;
use crate::infrastructure::security::bcrypt_service::BcryptService;
use crate::infrastructure::security::jwt_service::JwtService;

use crate::presentation::auth_controller::{login_user_command, renew_token_command};
use crate::presentation::users_controller::register_user_command;

#[tauri::command]
fn initialize_app(_app_handle: tauri::AppHandle) -> Result<(), String> {
    Ok(())
}

pub fn run() {
    tauri::Builder::default()
        .setup(|app| {
            let db_path = config::db_path()?;
            bootstrap(&db_path)?;

            let user_repository: Arc<dyn UserRepository> = Arc::new(SqliteUserRepository {
                connection: Mutex::new(open_connection(&db_path)?),
            });
            let perfil_repository: Arc<dyn PerfilRepository> = Arc::new(SqlitePerfilRepository {
                connection: Mutex::new(open_connection(&db_path)?),
            });
            let password_service: Arc<dyn PasswordService> = Arc::new(BcryptService);
            let token_service: Arc<dyn TokenService> = Arc::new(JwtService::new(config::jwt_secret()));

            app.manage(user_repository);
            app.manage(perfil_repository);
            app.manage(password_service);
            app.manage(token_service);

            Ok(())
        })
        .invoke_handler(tauri::generate_handler![
            register_user_command,
            login_user_command,
            renew_token_command,
            initialize_app
        ])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
