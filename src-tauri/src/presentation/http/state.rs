use std::sync::Arc;

use crate::domain::perfiles::repository::PerfilRepository;
use crate::domain::permisos::repository::PermisoRepository;
use crate::domain::services::password_service::PasswordService;
use crate::domain::services::token_service::TokenService;
use crate::domain::users::repository::UserRepository;

/// Dependencias compartidas por todos los handlers (inyección por estado de Axum).
#[derive(Clone)]
pub struct AppState {
    pub users: Arc<dyn UserRepository>,
    pub perfiles: Arc<dyn PerfilRepository>,
    pub permisos: Arc<dyn PermisoRepository>,
    pub passwords: Arc<dyn PasswordService>,
    pub tokens: Arc<dyn TokenService>,
}
