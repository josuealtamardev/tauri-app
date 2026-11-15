//! Raíz de composición: construye las dependencias una sola vez para que la app Tauri
//! (comandos `invoke`) y la API HTTP (Axum) usen exactamente las mismas.
use std::path::Path;
use std::sync::{Arc, Mutex};

use crate::infrastructure::config;
use crate::infrastructure::database::connection::open_connection;
use crate::infrastructure::database::schema::bootstrap as prepare_database;
use crate::infrastructure::database::sqlite_perfil_repository::SqlitePerfilRepository;
use crate::infrastructure::database::sqlite_permiso_repository::SqlitePermisoRepository;
use crate::infrastructure::database::sqlite_user_repository::SqliteUserRepository;
use crate::infrastructure::security::bcrypt_service::BcryptService;
use crate::infrastructure::security::jwt_service::JwtService;
use crate::presentation::http::{build_router, AppState};

/// Prepara la base de datos (esquema + datos iniciales) y crea los repositorios y servicios.
pub fn build_state(db_path: &Path) -> Result<AppState, String> {
    prepare_database(db_path)?;

    Ok(AppState {
        users: Arc::new(SqliteUserRepository { connection: Mutex::new(open_connection(db_path)?) }),
        perfiles: Arc::new(SqlitePerfilRepository { connection: Mutex::new(open_connection(db_path)?) }),
        permisos: Arc::new(SqlitePermisoRepository { connection: Mutex::new(open_connection(db_path)?) }),
        passwords: Arc::new(BcryptService),
        tokens: Arc::new(JwtService::new(config::jwt_secret()?)),
    })
}

/// Expone la API REST en `addr` hasta que el proceso termine.
pub async fn serve_http(state: AppState, addr: String) -> Result<(), String> {
    let listener = tokio::net::TcpListener::bind(&addr)
        .await
        .map_err(|e| format!("No se pudo abrir {}: {}", addr, e))?;
    println!("🚀 API corriendo en http://{}/api", addr);

    axum::serve(listener, build_router(state))
        .await
        .map_err(|e| format!("El servidor HTTP se detuvo: {}", e))
}
