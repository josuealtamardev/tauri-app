use rusqlite::Connection;
use std::path::Path;

/// Abre una conexión con los PRAGMA necesarios (claves foráneas activas, WAL y espera ante bloqueos).
pub fn open_connection(path: &Path) -> Result<Connection, String> {
    let conn = Connection::open(path).map_err(|e| format!("No se pudo abrir la base de datos: {}", e))?;
    conn.execute_batch(
        "PRAGMA foreign_keys = ON;
         PRAGMA journal_mode = WAL;
         PRAGMA busy_timeout = 5000;",
    )
    .map_err(|e| format!("No se pudo configurar la base de datos: {}", e))?;
    Ok(conn)
}
