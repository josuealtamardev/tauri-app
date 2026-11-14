use serde::{Deserialize, Serialize};

/// Un permiso representa un módulo del sistema (p. ej. `usuarios`, `perfiles`, `requisiciones`).
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct Permiso {
    pub id: Option<i64>,
    pub nombre: String,
    pub descripcion: Option<String>,
    pub created_at: Option<String>,
    pub updated_at: Option<String>,
}
