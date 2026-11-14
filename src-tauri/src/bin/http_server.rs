// Servidor HTTP (Axum) con la API REST: cargo run --bin http_server
use std::sync::{Arc, Mutex};

use tauri_app_lib::infrastructure::config;
use tauri_app_lib::infrastructure::database::connection::open_connection;
use tauri_app_lib::infrastructure::database::schema::bootstrap;
use tauri_app_lib::infrastructure::database::sqlite_perfil_repository::SqlitePerfilRepository;
use tauri_app_lib::infrastructure::database::sqlite_permiso_repository::SqlitePermisoRepository;
use tauri_app_lib::infrastructure::database::sqlite_user_repository::SqliteUserRepository;
use tauri_app_lib::infrastructure::security::bcrypt_service::BcryptService;
use tauri_app_lib::infrastructure::security::jwt_service::JwtService;
use tauri_app_lib::presentation::http::{build_router, AppState};

#[tokio::main]
async fn main() {
    let db_path = config::db_path().expect("No se pudo determinar la ruta de la base de datos");
    println!("📂 Base de datos: {:?}", db_path);
    bootstrap(&db_path).expect("Error preparando la base de datos");

    let state = AppState {
        users: Arc::new(SqliteUserRepository {
            connection: Mutex::new(open_connection(&db_path).expect("Error abriendo conexión de usuarios")),
        }),
        perfiles: Arc::new(SqlitePerfilRepository {
            connection: Mutex::new(open_connection(&db_path).expect("Error abriendo conexión de perfiles")),
        }),
        permisos: Arc::new(SqlitePermisoRepository {
            connection: Mutex::new(open_connection(&db_path).expect("Error abriendo conexión de permisos")),
        }),
        passwords: Arc::new(BcryptService),
        tokens: Arc::new(JwtService::new(config::jwt_secret())),
    };

    let addr = config::http_addr();
    let listener = tokio::net::TcpListener::bind(&addr)
        .await
        .unwrap_or_else(|e| panic!("No se pudo abrir {}: {}", addr, e));
    println!("🚀 API corriendo en http://{}/api", addr);

    axum::serve(listener, build_router(state)).await.unwrap();
}
