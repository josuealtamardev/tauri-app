pub mod domain;
pub mod application;
pub mod infrastructure;
pub mod presentation;
pub mod bootstrap;

use tauri::Manager;

use crate::bootstrap::{build_state, serve_http};
use crate::infrastructure::config;
use crate::presentation::auth_controller::{login_user_command, renew_token_command};
use crate::presentation::users_controller::register_user_command;

pub fn run() {
    tauri::Builder::default()
        .setup(|app| {
            let db_path = config::db_path()?;
            let state = build_state(&db_path)?;

            // 1) Recibe al front por IPC: los comandos `invoke` usan las mismas dependencias que la API.
            app.manage(state.users.clone());
            app.manage(state.perfiles.clone());
            app.manage(state.passwords.clone());
            app.manage(state.tokens.clone());

            // 2) Expone la API REST (Axum) en segundo plano mientras la app esté abierta.
            let addr = config::http_addr();
            tauri::async_runtime::spawn(async move {
                if let Err(e) = serve_http(state, addr).await {
                    eprintln!("❌ API HTTP no disponible: {}", e);
                }
            });

            Ok(())
        })
        .invoke_handler(tauri::generate_handler![
            register_user_command,
            login_user_command,
            renew_token_command
        ])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
