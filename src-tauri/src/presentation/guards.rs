use std::sync::Arc;

use crate::domain::auth::access::Access;
use crate::domain::error::AppError;
use crate::domain::services::token_service::TokenService;
use crate::domain::users::repository::UserRepository;

pub fn auth_guard(authorization: &str, token_service: &Arc<dyn TokenService>) -> Result<i64, String> {
    if authorization.is_empty() {
        return Err("Acceso denegado: Cabecera de autorización vacía".to_string());
    }

    if !authorization.starts_with("Bearer ") {
        return Err("Acceso denegado: Formato de token inválido".to_string());
    }

    let token = &authorization[7..];

    let user_id = token_service.validate_token(token)
        .map_err(|_| "Acceso denegado: Sesión expirada".to_string())?;

    Ok(user_id)
}

/// Valida el token y carga los permisos vigentes del usuario desde la base de datos
/// (así un cambio de perfil o una desactivación aplica de inmediato, sin esperar a que expire el token).
pub async fn authenticate(
    authorization: &str,
    users: &Arc<dyn UserRepository>,
    tokens: &Arc<dyn TokenService>,
) -> Result<Access, AppError> {
    let user_id = auth_guard(authorization, tokens).map_err(AppError::Unauthorized)?;

    let user = users
        .find_by_id(user_id)
        .await?
        .ok_or_else(|| AppError::Unauthorized("Acceso denegado: el usuario ya no existe".to_string()))?;

    if !user.is_activo {
        return Err(AppError::Unauthorized("Acceso denegado: la cuenta está desactivada".to_string()));
    }

    Ok(Access::from_user(&user))
}
