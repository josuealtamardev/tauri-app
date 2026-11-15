use axum::extract::{Path, State};
use axum::http::StatusCode;
use axum::routing::get;
use axum::{Extension, Json, Router};

use crate::application::users::create_user::CreateUserUseCase;
use crate::application::users::delete_user::DeleteUserUseCase;
use crate::application::users::get_all_users::GetAllUsersUseCase;
use crate::application::users::get_user::GetUserUseCase;
use crate::application::users::update_user::UpdateUserUseCase;
use crate::domain::auth::access::Access;
use crate::domain::users::entity::{NewUser, UpdateUser, User};
use super::error::ApiError;
use super::state::AppState;

pub fn routes() -> Router<AppState> {
    Router::new()
        .route("/usuarios", get(list).post(create))
        .route("/usuarios/{id}", get(show).put(update).delete(remove))
}

async fn list(State(state): State<AppState>) -> Result<Json<Vec<User>>, ApiError> {
    Ok(Json(GetAllUsersUseCase::new(state.users).execute().await?))
}

async fn show(State(state): State<AppState>, Path(id): Path<i64>) -> Result<Json<User>, ApiError> {
    Ok(Json(GetUserUseCase::new(state.users).execute(id).await?))
}

async fn create(
    State(state): State<AppState>,
    Extension(access): Extension<Access>,
    Json(datos): Json<NewUser>,
) -> Result<(StatusCode, Json<User>), ApiError> {
    let user = CreateUserUseCase::new(state.users, state.perfiles, state.passwords)
        .execute(datos, &access)
        .await?;
    Ok((StatusCode::CREATED, Json(user)))
}

async fn update(
    State(state): State<AppState>,
    Extension(access): Extension<Access>,
    Path(id): Path<i64>,
    Json(datos): Json<UpdateUser>,
) -> Result<Json<User>, ApiError> {
    let user = UpdateUserUseCase::new(state.users, state.perfiles, state.passwords)
        .execute(id, datos, &access)
        .await?;
    Ok(Json(user))
}

async fn remove(
    State(state): State<AppState>,
    Extension(access): Extension<Access>,
    Path(id): Path<i64>,
) -> Result<StatusCode, ApiError> {
    DeleteUserUseCase::new(state.users).execute(id, &access).await?;
    Ok(StatusCode::NO_CONTENT)
}
