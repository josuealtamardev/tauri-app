use axum::extract::{Request, State};
use axum::http::header::AUTHORIZATION;
use axum::middleware::Next;
use axum::response::Response;

use crate::domain::error::AppError;
use crate::presentation::guards::auth_guard;
use super::error::ApiError;
use super::state::AppState;

/// Id del usuario autenticado, disponible en los handlers con `Extension<AuthUser>`.
#[derive(Clone, Copy, Debug)]
pub struct AuthUser(pub i64);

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

    let user_id = auth_guard(header, &state.tokens).map_err(AppError::Unauthorized)?;
    request.extensions_mut().insert(AuthUser(user_id));

    Ok(next.run(request).await)
}
