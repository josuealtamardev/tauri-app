//! Consultas compartidas entre los repositorios SQLite (perfiles, permisos de un perfil, perfiles de un usuario).
use rusqlite::{params, Connection, OptionalExtension, Row};

use crate::domain::perfiles::entity::{Perfil, PerfilPermiso};

pub fn db_err(e: rusqlite::Error) -> String {
    e.to_string()
}

pub const PERFIL_COLUMNS: &str = "id, nombre, descripcion, created_at, updated_at";

/// Mapea una fila de `perfiles` (sin permisos).
pub fn map_perfil(row: &Row) -> rusqlite::Result<Perfil> {
    Ok(Perfil {
        id: Some(row.get(0)?),
        nombre: row.get(1)?,
        descripcion: row.get(2)?,
        created_at: row.get(3)?,
        updated_at: row.get(4)?,
        permisos: Vec::new(),
    })
}

/// Permisos CRUD de un perfil, con el nombre del permiso.
pub fn load_perfil_permisos(conn: &Connection, perfil_id: i64) -> Result<Vec<PerfilPermiso>, String> {
    let mut stmt = conn
        .prepare(
            "SELECT pp.permiso_id, p.nombre, pp.is_read, pp.is_create, pp.is_update, pp.is_delete
             FROM perfil_permiso pp
             JOIN permisos p ON p.id = pp.permiso_id
             WHERE pp.perfil_id = ?1
             ORDER BY p.id",
        )
        .map_err(db_err)?;

    let rows = stmt
        .query_map(params![perfil_id], |row| {
            Ok(PerfilPermiso {
                permiso_id: row.get(0)?,
                permiso_nombre: Some(row.get(1)?),
                is_read: row.get(2)?,
                is_create: row.get(3)?,
                is_update: row.get(4)?,
                is_delete: row.get(5)?,
            })
        })
        .map_err(db_err)?;

    rows.collect::<Result<Vec<_>, _>>().map_err(db_err)
}

/// Busca un perfil por id incluyendo sus permisos.
pub fn find_perfil(conn: &Connection, id: i64) -> Result<Option<Perfil>, String> {
    let sql = format!("SELECT {} FROM perfiles WHERE id = ?1", PERFIL_COLUMNS);
    let perfil = conn
        .query_row(&sql, params![id], map_perfil)
        .optional()
        .map_err(db_err)?;

    match perfil {
        Some(mut p) => {
            p.permisos = load_perfil_permisos(conn, id)?;
            Ok(Some(p))
        }
        None => Ok(None),
    }
}

/// Perfiles asignados a un usuario (con permisos).
pub fn load_perfiles_de_usuario(conn: &Connection, user_id: i64) -> Result<Vec<Perfil>, String> {
    let mut stmt = conn
        .prepare(
            "SELECT p.id, p.nombre, p.descripcion, p.created_at, p.updated_at
             FROM perfiles p
             JOIN perfil_user pu ON pu.perfil_id = p.id
             WHERE pu.user_id = ?1
             ORDER BY p.id",
        )
        .map_err(db_err)?;

    let mut perfiles = stmt
        .query_map(params![user_id], map_perfil)
        .map_err(db_err)?
        .collect::<Result<Vec<_>, _>>()
        .map_err(db_err)?;

    for perfil in perfiles.iter_mut() {
        if let Some(id) = perfil.id {
            perfil.permisos = load_perfil_permisos(conn, id)?;
        }
    }
    Ok(perfiles)
}

/// Reemplaza los permisos de un perfil.
pub fn replace_perfil_permisos(
    conn: &Connection,
    perfil_id: i64,
    permisos: &[PerfilPermiso],
    now: &str,
) -> Result<(), String> {
    conn.execute("DELETE FROM perfil_permiso WHERE perfil_id = ?1", params![perfil_id])
        .map_err(db_err)?;

    for p in permisos {
        conn.execute(
            "INSERT INTO perfil_permiso (perfil_id, permiso_id, is_read, is_create, is_update, is_delete, created_at, updated_at)
             VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?7)",
            params![perfil_id, p.permiso_id, p.is_read, p.is_create, p.is_update, p.is_delete, now],
        )
        .map_err(db_err)?;
    }
    Ok(())
}
