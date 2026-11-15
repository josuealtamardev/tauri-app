use axum::extract::State;
use axum::routing::post;
use axum::{Extension, Json, Router};
use serde::Deserialize;

use crate::application::auth::login_user::LoginUserUseCase;
use crate::application::auth::renew_token::RenewTokenUseCase;
use crate::domain::auth::access::Access;
use crate::domain::auth::response::LoginResponse;
use crate::domain::error::AppError;
use super::error::ApiError;
use super::state::AppState;

#[derive(Deserialize)]
struct LoginPayload {
    /// Correo electrónico o nombre de usuario.
    #[serde(alias = "email", alias = "usuario")]
    login: String,
    password: String,
}

pub fn public_routes() -> Router<AppState> {
    Router::new().route("/auth/login", post(login))
}

pub fn protected_routes() -> Router<AppState> {
    Router::new().route("/auth/renew", post(renew))
}

async fn login(
    State(state): State<AppState>,
    Json(payload): Json<LoginPayload>,
) -> Result<Json<LoginResponse>, ApiError> {
    let use_case = LoginUserUseCase::new(state.users, state.passwords, state.tokens);
    use_case
        .execute(&payload.login, &payload.password)
        .await
        .map(Json)
        .map_err(|e| ApiError(AppError::Unauthorized(e)))
}

async fn renew(
    State(state): State<AppState>,
    Extension(access): Extension<Access>,
) -> Result<Json<LoginResponse>, ApiError> {
    let use_case = RenewTokenUseCase::new(state.users, state.tokens);
    use_case
        .execute(access.user_id)
        .await
        .map(Json)
        .map_err(|e| ApiError(AppError::Unauthorized(e)))
}
