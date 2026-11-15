use std::path::PathBuf;

const APP_IDENTIFIER: &str = "com.josue.tauri-app";
const DB_FILE: &str = "laboratorio_piedad.db";
const JWT_SECRET_FILE: &str = "jwt_secret";
const MIN_SECRET_LEN: usize = 32;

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

/// Secreto para firmar los JWT.
///
/// 1. Si existe la variable de entorno `JWT_SECRET`, se usa.
/// 2. Si no, se lee el archivo `jwt_secret` junto a la base de datos.
/// 3. Si tampoco existe, se genera uno aleatorio (96 caracteres hex) y se guarda ahí,
///    de modo que los tokens sigan siendo válidos entre reinicios.
pub fn jwt_secret() -> Result<String, String> {
    if let Ok(secret) = std::env::var("JWT_SECRET") {
        let secret = secret.trim().to_string();
        if !secret.is_empty() {
            return Ok(secret);
        }
    }

    let file = db_path()?.with_file_name(JWT_SECRET_FILE);
    if let Ok(existing) = std::fs::read_to_string(&file) {
        let existing = existing.trim().to_string();
        if existing.len() >= MIN_SECRET_LEN {
            return Ok(existing);
        }
    }

    let mut bytes = [0u8; 48];
    getrandom::fill(&mut bytes).map_err(|e| format!("No se pudo generar el secreto JWT: {}", e))?;
    let secret: String = bytes.iter().map(|b| format!("{:02x}", b)).collect();
    std::fs::write(&file, &secret)
        .map_err(|e| format!("No se pudo guardar el secreto JWT en {:?}: {}", file, e))?;
    println!("🔑 Secreto JWT generado en {:?}", file);
    Ok(secret)
}

/// Dirección donde escucha el servidor HTTP (`LAB_HTTP_ADDR`, por defecto 127.0.0.1:4000).
pub fn http_addr() -> String {
    std::env::var("LAB_HTTP_ADDR").unwrap_or_else(|_| "127.0.0.1:4000".to_string())
}
