use rusqlite::Connection;
use std::path::{Path, PathBuf};

use super::connection::open_connection;

const SCHEMA: &str = "
CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    usuario TEXT NOT NULL UNIQUE,
    name TEXT NOT NULL,
    apellido_paterno TEXT NOT NULL,
    apellido_materno TEXT DEFAULT NULL,
    email TEXT NOT NULL UNIQUE,
    email_verified_at TEXT DEFAULT NULL,
    password TEXT NOT NULL,
    is_activo INTEGER NOT NULL DEFAULT 1,
    foto TEXT DEFAULT NULL,
    firma TEXT DEFAULT NULL,
    remember_token TEXT DEFAULT NULL,
    created_at TEXT DEFAULT NULL,
    updated_at TEXT DEFAULT NULL
);

CREATE TABLE IF NOT EXISTS perfiles (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    nombre TEXT NOT NULL UNIQUE,
    descripcion TEXT DEFAULT NULL,
    created_at TEXT DEFAULT NULL,
    updated_at TEXT DEFAULT NULL
);

CREATE TABLE IF NOT EXISTS permisos (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    nombre TEXT NOT NULL UNIQUE,
    descripcion TEXT DEFAULT NULL,
    created_at TEXT DEFAULT NULL,
    updated_at TEXT DEFAULT NULL
);

CREATE TABLE IF NOT EXISTS perfil_user (
    user_id INTEGER NOT NULL,
    perfil_id INTEGER NOT NULL,
    created_at TEXT DEFAULT NULL,
    updated_at TEXT DEFAULT NULL,
    PRIMARY KEY (user_id, perfil_id),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (perfil_id) REFERENCES perfiles(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS perfil_permiso (
    perfil_id INTEGER NOT NULL,
    permiso_id INTEGER NOT NULL,
    is_read INTEGER NOT NULL DEFAULT 0,
    is_create INTEGER NOT NULL DEFAULT 0,
    is_update INTEGER NOT NULL DEFAULT 0,
    is_delete INTEGER NOT NULL DEFAULT 0,
    created_at TEXT DEFAULT NULL,
    updated_at TEXT DEFAULT NULL,
    PRIMARY KEY (perfil_id, permiso_id),
    FOREIGN KEY (perfil_id) REFERENCES perfiles(id) ON DELETE CASCADE,
    FOREIGN KEY (permiso_id) REFERENCES permisos(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_perfil_user_perfil ON perfil_user(perfil_id);
CREATE INDEX IF NOT EXISTS idx_perfil_permiso_permiso ON perfil_permiso(permiso_id);
";

/// Crea las tablas del módulo de seguridad (usuarios, perfiles, permisos y sus relaciones).
pub fn init_schema(conn: &Connection) -> Result<(), String> {
    conn.execute_batch(SCHEMA)
        .map_err(|e| format!("Error creando el esquema: {}", e))
}

/// Ubicaciones donde se busca el archivo con los datos iniciales.
fn seed_candidates() -> Vec<PathBuf> {
    let mut paths = Vec::new();
    if let Ok(custom) = std::env::var("LAB_SEED_FILE") {
        paths.push(PathBuf::from(custom));
    }
    // Instalado: Tauri copia los recursos junto al ejecutable.
    if let Some(dir) = std::env::current_exe().ok().and_then(|p| p.parent().map(|d| d.to_path_buf())) {
        paths.push(dir.join("seeds/seguridad_seed.sql"));
        paths.push(dir.join("resources/seeds/seguridad_seed.sql"));
    }
    paths.push(PathBuf::from("seeds/seguridad_seed.sql"));
    paths.push(PathBuf::from("src-tauri/seeds/seguridad_seed.sql"));
    paths
}

/// Carga los datos iniciales solo si la tabla `users` está vacía. Devuelve `true` si cargó datos.
pub fn seed_if_empty(conn: &Connection) -> Result<bool, String> {
    let users: i64 = conn
        .query_row("SELECT COUNT(*) FROM users", [], |row| row.get(0))
        .map_err(|e| e.to_string())?;
    if users > 0 {
        return Ok(false);
    }

    let Some(path) = seed_candidates().into_iter().find(|p| p.is_file()) else {
        eprintln!("ℹ️  No se encontró seeds/seguridad_seed.sql: la base de datos queda vacía.");
        return Ok(false);
    };

    let sql = std::fs::read_to_string(&path)
        .map_err(|e| format!("No se pudo leer {:?}: {}", path, e))?;
    conn.execute_batch(&format!("BEGIN;\n{}\nCOMMIT;", sql))
        .map_err(|e| {
            let _ = conn.execute_batch("ROLLBACK;");
            format!("Error cargando los datos iniciales: {}", e)
        })?;
    println!("✅ Datos iniciales cargados desde {:?}", path);
    Ok(true)
}

/// Prepara la base de datos: crea el esquema y carga los datos iniciales si hace falta.
pub fn bootstrap(path: &Path) -> Result<(), String> {
    let conn = open_connection(path)?;
    init_schema(&conn)?;
    seed_if_empty(&conn)?;
    Ok(())
}
