use axum::extract::{Path, State};
use axum::http::StatusCode;
use axum::routing::get;
use axum::{Json, Router};

use crate::application::permisos::create_permiso::CreatePermisoUseCase;
use crate::application::permisos::delete_permiso::DeletePermisoUseCase;
use crate::application::permisos::get_all_permisos::GetAllPermisosUseCase;
use crate::application::permisos::get_permiso::GetPermisoUseCase;
use crate::application::permisos::update_permiso::UpdatePermisoUseCase;
use crate::domain::permisos::entity::Permiso;
use super::error::ApiError;
use super::state::AppState;

pub fn routes() -> Router<AppState> {
    Router::new()
        .route("/permisos", get(list).post(create))
        .route("/permisos/{id}", get(show).put(update).delete(remove))
}

async fn list(State(state): State<AppState>) -> Result<Json<Vec<Permiso>>, ApiError> {
    Ok(Json(GetAllPermisosUseCase::new(state.permisos).execute().await?))
}

async fn show(State(state): State<AppState>, Path(id): Path<i64>) -> Result<Json<Permiso>, ApiError> {
    Ok(Json(GetPermisoUseCase::new(state.permisos).execute(id).await?))
}

async fn create(
    State(state): State<AppState>,
    Json(datos): Json<Permiso>,
) -> Result<(StatusCode, Json<Permiso>), ApiError> {
    let permiso = CreatePermisoUseCase::new(state.permisos).execute(datos).await?;
    Ok((StatusCode::CREATED, Json(permiso)))
}

async fn update(
    State(state): State<AppState>,
    Path(id): Path<i64>,
    Json(datos): Json<Permiso>,
) -> Result<Json<Permiso>, ApiError> {
    Ok(Json(UpdatePermisoUseCase::new(state.permisos).execute(id, datos).await?))
}

async fn remove(State(state): State<AppState>, Path(id): Path<i64>) -> Result<StatusCode, ApiError> {
    DeletePermisoUseCase::new(state.permisos).execute(id).await?;
    Ok(StatusCode::NO_CONTENT)
}
