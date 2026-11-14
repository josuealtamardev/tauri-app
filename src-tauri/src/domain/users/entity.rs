use serde::{Deserialize, Serialize};
use crate::domain::perfiles::entity::Perfil;

fn default_true() -> bool {
    true
}

/// Usuario persistido. `password` y `remember_token` nunca se serializan hacia el cliente.
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct User {
    pub id: Option<i64>,
    pub usuario: String,
    pub name: String,
    pub apellido_paterno: String,
    pub apellido_materno: Option<String>,
    pub email: String,
    pub email_verified_at: Option<String>,
    #[serde(default, skip_serializing)]
    pub password: String,
    #[serde(default = "default_true")]
    pub is_activo: bool,
    pub foto: Option<String>,
    pub firma: Option<String>,
    #[serde(default, skip_serializing)]
    pub remember_token: Option<String>,
    pub created_at: Option<String>,
    pub updated_at: Option<String>,
    /// Perfiles asignados (tabla `perfil_user`), cada uno con sus permisos.
    #[serde(default)]
    pub perfiles: Vec<Perfil>,
}

/// Datos de entrada para crear un usuario.
#[derive(Debug, Clone, Deserialize)]
pub struct NewUser {
    pub usuario: String,
    pub name: String,
    pub apellido_paterno: String,
    pub apellido_materno: Option<String>,
    pub email: String,
    pub password: String,
    #[serde(default = "default_true")]
    pub is_activo: bool,
    pub foto: Option<String>,
    pub firma: Option<String>,
    #[serde(default)]
    pub perfil_ids: Vec<i64>,
}

/// Datos de entrada para actualizar un usuario; solo se modifican los campos presentes.
#[derive(Debug, Clone, Default, Deserialize)]
pub struct UpdateUser {
    pub usuario: Option<String>,
    pub name: Option<String>,
    pub apellido_paterno: Option<String>,
    pub apellido_materno: Option<String>,
    pub email: Option<String>,
    pub password: Option<String>,
    pub is_activo: Option<bool>,
    pub foto: Option<String>,
    pub firma: Option<String>,
    /// Si viene, reemplaza todos los perfiles del usuario.
    pub perfil_ids: Option<Vec<i64>>,
}
