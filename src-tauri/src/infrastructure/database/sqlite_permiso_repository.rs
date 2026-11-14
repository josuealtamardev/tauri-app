use async_trait::async_trait;
use rusqlite::{params, Connection, OptionalExtension, Row};
use std::sync::Mutex;

use crate::domain::permisos::entity::Permiso;
use crate::domain::permisos::repository::PermisoRepository;
use super::common::db_err;

const COLUMNS: &str = "id, nombre, descripcion, created_at, updated_at";

fn map_permiso(row: &Row) -> rusqlite::Result<Permiso> {
    Ok(Permiso {
        id: Some(row.get(0)?),
        nombre: row.get(1)?,
        descripcion: row.get(2)?,
        created_at: row.get(3)?,
        updated_at: row.get(4)?,
    })
}

pub struct SqlitePermisoRepository {
    pub connection: Mutex<Connection>,
}

#[async_trait]
impl PermisoRepository for SqlitePermisoRepository {
    async fn create(&self, mut permiso: Permiso) -> Result<Permiso, String> {
        let conn = self.connection.lock().map_err(|e| format!("Error de bloqueo Mutex: {}", e))?;
        conn.execute(
            "INSERT INTO permisos (nombre, descripcion, created_at, updated_at) VALUES (?1, ?2, ?3, ?4)",
            params![permiso.nombre, permiso.descripcion, permiso.created_at, permiso.updated_at],
        )
        .map_err(db_err)?;
        permiso.id = Some(conn.last_insert_rowid());
        Ok(permiso)
    }

    async fn find_by_id(&self, id: i64) -> Result<Option<Permiso>, String> {
        let conn = self.connection.lock().map_err(|e| e.to_string())?;
        conn.query_row(
            &format!("SELECT {} FROM permisos WHERE id = ?1", COLUMNS),
            params![id],
            map_permiso,
        )
        .optional()
        .map_err(db_err)
    }

    async fn find_by_nombre(&self, nombre: &str) -> Result<Option<Permiso>, String> {
        let conn = self.connection.lock().map_err(|e| e.to_string())?;
        conn.query_row(
            &format!("SELECT {} FROM permisos WHERE nombre = ?1", COLUMNS),
            params![nombre],
            map_permiso,
        )
        .optional()
        .map_err(db_err)
    }

    async fn find_all(&self) -> Result<Vec<Permiso>, String> {
        let conn = self.connection.lock().map_err(|e| e.to_string())?;
        let mut stmt = conn
            .prepare(&format!("SELECT {} FROM permisos ORDER BY id", COLUMNS))
            .map_err(db_err)?;
        let rows = stmt.query_map([], map_permiso).map_err(db_err)?;
        rows.collect::<Result<Vec<_>, _>>().map_err(db_err)
    }

    async fn update(&self, permiso: Permiso) -> Result<Permiso, String> {
        let id = permiso.id.ok_or("El permiso no tiene ID")?;
        let conn = self.connection.lock().map_err(|e| e.to_string())?;
        conn.execute(
            "UPDATE permisos SET nombre = ?1, descripcion = ?2, updated_at = ?3 WHERE id = ?4",
            params![permiso.nombre, permiso.descripcion, permiso.updated_at, id],
        )
        .map_err(db_err)?;
        Ok(permiso)
    }

    async fn delete(&self, id: i64) -> Result<bool, String> {
        let conn = self.connection.lock().map_err(|e| e.to_string())?;
        let affected = conn
            .execute("DELETE FROM permisos WHERE id = ?1", params![id])
            .map_err(db_err)?;
        Ok(affected > 0)
    }
}
