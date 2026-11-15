// Servidor HTTP independiente (sin ventana): cargo run --bin http_server
// La app de escritorio ya levanta esta misma API al abrirse; este binario sirve para usarla sola.
use tauri_app_lib::bootstrap::{build_state, serve_http};
use tauri_app_lib::infrastructure::config;

#[tokio::main]
async fn main() {
    let db_path = config::db_path().expect("No se pudo determinar la ruta de la base de datos");
    println!("📂 Base de datos: {:?}", db_path);

    let state = build_state(&db_path).expect("Error preparando la base de datos");

    if let Err(e) = serve_http(state, config::http_addr()).await {
        eprintln!("❌ {}", e);
        std::process::exit(1);
    }
}
