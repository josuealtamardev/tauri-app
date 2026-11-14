use serde::{Deserialize, Serialize};

/// Permisos CRUD que un perfil tiene sobre un módulo (tabla `perfil_permiso`).
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct PerfilPermiso {
    pub permiso_id: i64,
    #[serde(default)]
    pub permiso_nombre: Option<String>,
    #[serde(default)]
    pub is_read: bool,
    #[serde(default)]
    pub is_create: bool,
    #[serde(default)]
    pub is_update: bool,
    #[serde(default)]
    pub is_delete: bool,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct Perfil {
    pub id: Option<i64>,
    pub nombre: String,
    pub descripcion: Option<String>,
    pub created_at: Option<String>,
    pub updated_at: Option<String>,
    #[serde(default)]
    pub permisos: Vec<PerfilPermiso>,
}
