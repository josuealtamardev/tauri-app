use std::path::PathBuf;

const APP_IDENTIFIER: &str = "com.josue.tauri-app";
const DB_FILE: &str = "laboratorio_piedad.db";
const DEV_JWT_SECRET: &str = "dev-only-secret-change-me-with-JWT_SECRET";

/// Ruta de la base de datos SQLite compartida por la app Tauri y el servidor HTTP.
/// Se puede forzar con `LAB_DB_PATH`; por defecto vive en el directorio de datos del usuario
/// (en Windows: `%APPDATA%\com.josue.tauri-app`).
pub fn db_path() -> Result<PathBuf, String> {
    if let Ok(custom) = std::env::var("LAB_DB_PATH") {
        let path = PathBuf::from(custom);
        if let Some(parent) = path.parent() {
            std::fs::create_dir_all(parent).map_err(|e| e.to_string())?;
        }
        return Ok(path);
    }

    let base = directories::BaseDirs::new()
        .ok_or_else(|| "No se pudo determinar el directorio de datos del usuario".to_string())?;
    let dir = base.data_dir().join(APP_IDENTIFIER);
    std::fs::create_dir_all(&dir).map_err(|e| e.to_string())?;
    Ok(dir.join(DB_FILE))
}

/// Secreto para firmar los JWT: variable de entorno `JWT_SECRET`.
pub fn jwt_secret() -> String {
    std::env::var("JWT_SECRET").unwrap_or_else(|_| {
        eprintln!("⚠️  JWT_SECRET no está definido: se usa un secreto de desarrollo. No lo uses en producción.");
        DEV_JWT_SECRET.to_string()
    })
}

/// Dirección donde escucha el servidor HTTP (`LAB_HTTP_ADDR`, por defecto 127.0.0.1:4000).
pub fn http_addr() -> String {
    std::env::var("LAB_HTTP_ADDR").unwrap_or_else(|_| "127.0.0.1:4000".to_string())
}
