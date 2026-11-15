use axum::extract::{Request, State};
use axum::http::header::AUTHORIZATION;
use axum::http::Method;
use axum::middleware::Next;
use axum::response::Response;

use crate::domain::auth::access::{Access, Action};
use crate::domain::error::AppError;
use crate::presentation::guards::authenticate;
use super::error::ApiError;
use super::state::AppState;

/// Exige un JWT válido y de un usuario activo. Deja los permisos del usuario (`Access`)
/// disponibles en los handlers con `Extension<Access>`.
pub async fn require_auth(
    State(state): State<AppState>,
    mut request: Request,
    next: Next,
) -> Result<Response, ApiError> {
    let header = request
        .headers()
        .get(AUTHORIZATION)
        .and_then(|h| h.to_str().ok())
        .unwrap_or("");

    let access = authenticate(header, &state.users, &state.tokens).await?;
    request.extensions_mut().insert(access);

    Ok(next.run(request).await)
}

/// Módulo que protege un grupo de rutas (`usuarios`, `perfiles`, `permisos`).
#[derive(Clone)]
pub struct ModuleGuard(pub &'static str);

/// Autoriza según el método HTTP: GET = leer, POST = crear, PUT = actualizar, DELETE = eliminar.
/// El perfil con el permiso `administrador` pasa siempre.
pub async fn authorize(
    State(guard): State<ModuleGuard>,
    request: Request,
    next: Next,
) -> Result<Response, ApiError> {
    let access = request
        .extensions()
        .get::<Access>()
        .cloned()
        .ok_or_else(|| AppError::Unauthorized("Sesión no válida".to_string()))?;

    let action = match *request.method() {
        Method::GET | Method::HEAD => Action::Read,
        Method::POST => Action::Create,
        Method::PUT | Method::PATCH => Action::Update,
        Method::DELETE => Action::Delete,
        _ => return Err(AppError::Forbidden("Método no permitido".to_string()).into()),
    };

    if !access.can(guard.0, action) {
        return Err(AppError::Forbidden(format!(
            "No tienes permiso para esta operación en el módulo '{}'",
            guard.0
        ))
        .into());
    }

    Ok(next.run(request).await)
}
