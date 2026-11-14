use async_trait::async_trait;
use rusqlite::{params, Connection, OptionalExtension, Row, ToSql};
use std::sync::Mutex;

use crate::domain::time;
use crate::domain::users::entity::User;
use crate::domain::users::repository::UserRepository;
use super::common::{db_err, load_perfiles_de_usuario};

const USER_COLUMNS: &str = "id, usuario, name, apellido_paterno, apellido_materno, email, email_verified_at, \
                            password, is_activo, foto, firma, remember_token, created_at, updated_at";

fn map_user(row: &Row) -> rusqlite::Result<User> {
    Ok(User {
        id: Some(row.get(0)?),
        usuario: row.get(1)?,
        name: row.get(2)?,
        apellido_paterno: row.get(3)?,
        apellido_materno: row.get(4)?,
        email: row.get(5)?,
        email_verified_at: row.get(6)?,
        password: row.get(7)?,
        is_activo: row.get(8)?,
        foto: row.get(9)?,
        firma: row.get(10)?,
        remember_token: row.get(11)?,
        created_at: row.get(12)?,
        updated_at: row.get(13)?,
        perfiles: Vec::new(),
    })
}

/// Busca un usuario con `WHERE <clause>` y le carga los perfiles.
fn find_one<P: ToSql>(conn: &Connection, clause: &str, param: P) -> Result<Option<User>, String> {
    let sql = format!("SELECT {} FROM users WHERE {}", USER_COLUMNS, clause);
    let user = conn
        .query_row(&sql, params![param], map_user)
        .optional()
        .map_err(db_err)?;

    match user {
        Some(mut u) => {
            if let Some(id) = u.id {
                u.perfiles = load_perfiles_de_usuario(conn, id)?;
            }
            Ok(Some(u))
        }
        None => Ok(None),
    }
}

/// Reemplaza las filas de `perfil_user` del usuario.
fn replace_perfiles(conn: &Connection, user_id: i64, perfil_ids: &[i64], now: &str) -> Result<(), String> {
    conn.execute("DELETE FROM perfil_user WHERE user_id = ?1", params![user_id])
        .map_err(db_err)?;
    for perfil_id in perfil_ids {
        conn.execute(
            "INSERT OR IGNORE INTO perfil_user (user_id, perfil_id, created_at, updated_at) VALUES (?1, ?2, ?3, ?3)",
            params![user_id, perfil_id, now],
        )
        .map_err(db_err)?;
    }
    Ok(())
}

pub struct SqliteUserRepository {
    pub connection: Mutex<Connection>,
}

#[async_trait]
impl UserRepository for SqliteUserRepository {
    async fn create(&self, user: User, perfil_ids: Vec<i64>) -> Result<User, String> {
        let conn = self.connection.lock().map_err(|e| format!("Error de bloqueo Mutex: {}", e))?;
        let now = time::now();

        let tx = conn.unchecked_transaction().map_err(db_err)?;
        tx.execute(
            "INSERT INTO users (usuario, name, apellido_paterno, apellido_materno, email, email_verified_at,
                                password, is_activo, foto, firma, remember_token, created_at, updated_at)
             VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10, ?11, ?12, ?13)",
            params![
                user.usuario,
                user.name,
                user.apellido_paterno,
                user.apellido_materno,
                user.email,
                user.email_verified_at,
                user.password,
                user.is_activo,
                user.foto,
                user.firma,
                user.remember_token,
                user.created_at,
                user.updated_at,
            ],
        )
        .map_err(db_err)?;
        let id = tx.last_insert_rowid();
        replace_perfiles(&tx, id, &perfil_ids, &now)?;
        tx.commit().map_err(db_err)?;

        find_one(&conn, "id = ?1", id)?.ok_or_else(|| "El usuario no se pudo leer tras crearlo".to_string())
    }

    async fn find_by_email(&self, email: &str) -> Result<Option<User>, String> {
        let conn = self.connection.lock().map_err(|e| e.to_string())?;
        find_one(&conn, "email = ?1 COLLATE NOCASE", email)
    }

    async fn find_by_usuario(&self, usuario: &str) -> Result<Option<User>, String> {
        let conn = self.connection.lock().map_err(|e| e.to_string())?;
        find_one(&conn, "usuario = ?1 COLLATE NOCASE", usuario)
    }

    async fn find_by_id(&self, id: i64) -> Result<Option<User>, String> {
        let conn = self.connection.lock().map_err(|e| e.to_string())?;
        find_one(&conn, "id = ?1", id)
    }

    async fn find_all(&self) -> Result<Vec<User>, String> {
        let conn = self.connection.lock().map_err(|e| e.to_string())?;
        let mut stmt = conn
            .prepare(&format!("SELECT {} FROM users ORDER BY id", USER_COLUMNS))
            .map_err(db_err)?;
        let mut users = stmt
            .query_map([], map_user)
            .map_err(db_err)?
            .collect::<Result<Vec<_>, _>>()
            .map_err(db_err)?;

        for user in users.iter_mut() {
            if let Some(id) = user.id {
                user.perfiles = load_perfiles_de_usuario(&conn, id)?;
            }
        }
        Ok(users)
    }

    async fn update(&self, user: User, perfil_ids: Option<Vec<i64>>) -> Result<User, String> {
        let id = user.id.ok_or("El usuario no tiene ID")?;
        let conn = self.connection.lock().map_err(|e| e.to_string())?;
        let now = time::now();

        let tx = conn.unchecked_transaction().map_err(db_err)?;
        tx.execute(
            "UPDATE users SET usuario = ?1, name = ?2, apellido_paterno = ?3, apellido_materno = ?4,
                              email = ?5, password = ?6, is_activo = ?7, foto = ?8, firma = ?9, updated_at = ?10
             WHERE id = ?11",
            params![
                user.usuario,
                user.name,
                user.apellido_paterno,
                user.apellido_materno,
                user.email,
                user.password,
                user.is_activo,
                user.foto,
                user.firma,
                user.updated_at,
                id,
            ],
        )
        .map_err(db_err)?;
        if let Some(ids) = perfil_ids {
            replace_perfiles(&tx, id, &ids, &now)?;
        }
        tx.commit().map_err(db_err)?;

        find_one(&conn, "id = ?1", id)?.ok_or_else(|| "El usuario no existe".to_string())
    }

    async fn delete(&self, id: i64) -> Result<bool, String> {
        let conn = self.connection.lock().map_err(|e| e.to_string())?;
        let affected = conn
            .execute("DELETE FROM users WHERE id = ?1", params![id])
            .map_err(db_err)?;
        Ok(affected > 0)
    }
}
