use async_trait::async_trait;
use rusqlite::{params, Connection, OptionalExtension};
use std::sync::Mutex;

use crate::domain::perfiles::entity::{Perfil, PerfilPermiso};
use crate::domain::perfiles::repository::PerfilRepository;
use crate::domain::time;
use super::common::{db_err, find_perfil, load_perfil_permisos, map_perfil, replace_perfil_permisos, PERFIL_COLUMNS};

pub struct SqlitePerfilRepository {
    pub connection: Mutex<Connection>,
}

#[async_trait]
impl PerfilRepository for SqlitePerfilRepository {
    async fn create(&self, perfil: Perfil) -> Result<Perfil, String> {
        let conn = self.connection.lock().map_err(|e| format!("Error de bloqueo Mutex: {}", e))?;
        let now = time::now();

        let tx = conn.unchecked_transaction().map_err(db_err)?;
        tx.execute(
            "INSERT INTO perfiles (nombre, descripcion, created_at, updated_at) VALUES (?1, ?2, ?3, ?4)",
            params![perfil.nombre, perfil.descripcion, perfil.created_at, perfil.updated_at],
        )
        .map_err(db_err)?;
        let id = tx.last_insert_rowid();
        replace_perfil_permisos(&tx, id, &perfil.permisos, &now)?;
        tx.commit().map_err(db_err)?;

        find_perfil(&conn, id)?.ok_or_else(|| "El perfil no se pudo leer tras crearlo".to_string())
    }

    async fn find_by_nombre(&self, nombre: &str) -> Result<Option<Perfil>, String> {
        let conn = self.connection.lock().map_err(|e| e.to_string())?;
        let id: Option<i64> = conn
            .query_row("SELECT id FROM perfiles WHERE nombre = ?1", params![nombre], |r| r.get(0))
            .optional()
            .map_err(db_err)?;
        match id {
            Some(id) => find_perfil(&conn, id),
            None => Ok(None),
        }
    }

    async fn find_by_id(&self, id: i64) -> Result<Option<Perfil>, String> {
        let conn = self.connection.lock().map_err(|e| e.to_string())?;
        find_perfil(&conn, id)
    }

    async fn find_all(&self) -> Result<Vec<Perfil>, String> {
        let conn = self.connection.lock().map_err(|e| e.to_string())?;
        let mut stmt = conn
            .prepare(&format!("SELECT {} FROM perfiles ORDER BY nombre ASC", PERFIL_COLUMNS))
            .map_err(db_err)?;
        let mut perfiles = stmt
            .query_map([], map_perfil)
            .map_err(db_err)?
            .collect::<Result<Vec<_>, _>>()
            .map_err(db_err)?;

        for perfil in perfiles.iter_mut() {
            if let Some(id) = perfil.id {
                perfil.permisos = load_perfil_permisos(&conn, id)?;
            }
        }
        Ok(perfiles)
    }

    async fn update(&self, perfil: Perfil) -> Result<Perfil, String> {
        let id = perfil.id.ok_or("El perfil no tiene ID")?;
        let conn = self.connection.lock().map_err(|e| e.to_string())?;
        conn.execute(
            "UPDATE perfiles SET nombre = ?1, descripcion = ?2, updated_at = ?3 WHERE id = ?4",
            params![perfil.nombre, perfil.descripcion, perfil.updated_at, id],
        )
        .map_err(db_err)?;
        find_perfil(&conn, id)?.ok_or_else(|| "El perfil no existe".to_string())
    }

    async fn set_permisos(&self, perfil_id: i64, permisos: Vec<PerfilPermiso>) -> Result<Perfil, String> {
        let conn = self.connection.lock().map_err(|e| e.to_string())?;
        let now = time::now();

        let tx = conn.unchecked_transaction().map_err(db_err)?;
        replace_perfil_permisos(&tx, perfil_id, &permisos, &now)?;
        tx.execute(
            "UPDATE perfiles SET updated_at = ?1 WHERE id = ?2",
            params![now, perfil_id],
        )
        .map_err(db_err)?;
        tx.commit().map_err(db_err)?;

        find_perfil(&conn, perfil_id)?.ok_or_else(|| "El perfil no existe".to_string())
    }

    async fn delete(&self, id: i64) -> Result<bool, String> {
        let conn = self.connection.lock().map_err(|e| e.to_string())?;
        let affected = conn
            .execute("DELETE FROM perfiles WHERE id = ?1", params![id])
            .map_err(db_err)?;
        Ok(affected > 0)
    }
}
