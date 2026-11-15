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

#[cfg(test)]
mod tests {
    use super::*;
    use crate::domain::perfiles::entity::{Perfil, PerfilPermiso};

    fn permiso(nombre: &str, r: bool, c: bool, u: bool, d: bool) -> PerfilPermiso {
        PerfilPermiso {
            permiso_id: 1,
            permiso_nombre: Some(nombre.to_string()),
            is_read: r,
            is_create: c,
            is_update: u,
            is_delete: d,
        }
    }

    fn perfil(nombre: &str, permisos: Vec<PerfilPermiso>) -> Perfil {
        Perfil { id: Some(1), nombre: nombre.to_string(), descripcion: None, created_at: None, updated_at: None, permisos }
    }

    fn usuario(perfiles: Vec<Perfil>) -> User {
        User {
            id: Some(7),
            usuario: "U".into(),
            name: "Nombre".into(),
            apellido_paterno: "Apellido".into(),
            apellido_materno: None,
            email: "u@example.com".into(),
            email_verified_at: None,
            password: String::new(),
            is_activo: true,
            foto: None,
            firma: None,
            remember_token: None,
            created_at: None,
            updated_at: None,
            perfiles,
        }
    }

    #[test]
    fn el_administrador_puede_todo() {
        let access = Access::from_user(&usuario(vec![perfil(
            "administrador",
            vec![permiso(ADMIN_PERMISO, true, true, true, true)],
        )]));

        assert!(access.is_admin());
        assert!(access.can(MODULO_USUARIOS, Action::Delete));
        assert!(access.can("modulo-inexistente", Action::Create));
        assert!(access.require_admin("x").is_ok());
    }

    #[test]
    fn el_permiso_administrador_sin_banderas_no_cuenta() {
        let access = Access::from_user(&usuario(vec![perfil(
            "x",
            vec![permiso(ADMIN_PERMISO, false, false, false, false)],
        )]));

        assert!(!access.is_admin());
        assert!(matches!(access.require_admin("solo admin"), Err(AppError::Forbidden(_))));
    }

    #[test]
    fn un_perfil_solo_puede_lo_que_se_le_asigno() {
        let access = Access::from_user(&usuario(vec![perfil(
            "gerente",
            vec![permiso(MODULO_USUARIOS, true, false, true, false)],
        )]));

        assert!(!access.is_admin());
        assert!(access.can(MODULO_USUARIOS, Action::Read));
        assert!(access.can(MODULO_USUARIOS, Action::Update));
        assert!(!access.can(MODULO_USUARIOS, Action::Create));
        assert!(!access.can(MODULO_USUARIOS, Action::Delete));
        assert!(!access.can(MODULO_PERFILES, Action::Read));
        assert!(!access.can(MODULO_PERMISOS, Action::Read));
    }

    #[test]
    fn con_varios_perfiles_se_suman_los_permisos() {
        let access = Access::from_user(&usuario(vec![
            perfil("lector", vec![permiso(MODULO_USUARIOS, true, false, false, false)]),
            perfil("editor", vec![permiso(MODULO_USUARIOS, false, true, true, false)]),
        ]));

        assert!(access.can(MODULO_USUARIOS, Action::Read));
        assert!(access.can(MODULO_USUARIOS, Action::Create));
        assert!(access.can(MODULO_USUARIOS, Action::Update));
        assert!(!access.can(MODULO_USUARIOS, Action::Delete));
    }

    #[test]
    fn el_nombre_del_modulo_no_distingue_mayusculas() {
        let access = Access::from_user(&usuario(vec![perfil("x", vec![permiso("Usuarios", true, false, false, false)])]));
        assert!(access.can("usuarios", Action::Read));
    }

    #[test]
    fn un_usuario_sin_perfiles_no_puede_nada() {
        let access = Access::from_user(&usuario(vec![]));
        assert!(!access.is_admin());
        assert!(!access.can(MODULO_USUARIOS, Action::Read));
        assert_eq!(access.user_id, 7);
    }
}
