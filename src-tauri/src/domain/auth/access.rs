use std::collections::HashMap;

use crate::domain::error::AppError;
use crate::domain::users::entity::User;

/// Nombre del permiso que da acceso total al sistema.
pub const ADMIN_PERMISO: &str = "administrador";

/// Módulos protegidos del sistema (coinciden con `permisos.nombre`).
pub const MODULO_USUARIOS: &str = "usuarios";
pub const MODULO_PERFILES: &str = "perfiles";
pub const MODULO_PERMISOS: &str = "permisos";

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum Action {
    Read = 0,
    Create = 1,
    Update = 2,
    Delete = 3,
}

/// Lo que un usuario autenticado puede hacer: la unión de los permisos de todos sus perfiles.
#[derive(Debug, Clone)]
pub struct Access {
    pub user_id: i64,
    is_admin: bool,
    /// nombre del permiso (minúsculas) -> [leer, crear, actualizar, eliminar]
    grants: HashMap<String, [bool; 4]>,
}

impl Access {
    pub fn from_user(user: &User) -> Self {
        let mut grants: HashMap<String, [bool; 4]> = HashMap::new();

        for perfil in &user.perfiles {
            for permiso in &perfil.permisos {
                let Some(nombre) = &permiso.permiso_nombre else { continue };
                let flags = grants.entry(nombre.to_lowercase()).or_insert([false; 4]);
                flags[Action::Read as usize] |= permiso.is_read;
                flags[Action::Create as usize] |= permiso.is_create;
                flags[Action::Update as usize] |= permiso.is_update;
                flags[Action::Delete as usize] |= permiso.is_delete;
            }
        }

        let is_admin = grants
            .get(ADMIN_PERMISO)
            .map(|flags| flags.iter().any(|f| *f))
            .unwrap_or(false);

        Self { user_id: user.id.unwrap_or_default(), is_admin, grants }
    }

    pub fn is_admin(&self) -> bool {
        self.is_admin
    }

    /// El administrador puede todo; el resto necesita la bandera del módulo.
    pub fn can(&self, modulo: &str, action: Action) -> bool {
        if self.is_admin {
            return true;
        }
        self.grants
            .get(&modulo.to_lowercase())
            .map(|flags| flags[action as usize])
            .unwrap_or(false)
    }

    pub fn require_admin(&self, mensaje: &str) -> Result<(), AppError> {
        if self.is_admin {
            Ok(())
        } else {
            Err(AppError::Forbidden(mensaje.to_string()))
        }
    }
}
