use axum::extract::{Path, State};
use axum::http::StatusCode;
use axum::routing::{get, put};
use axum::{Extension, Json, Router};

use crate::domain::auth::access::Access;
use crate::application::perfiles::create_perfil::CreatePerfilUseCase;
use crate::application::perfiles::delete_perfil::DeletePerfilUseCase;
use crate::application::perfiles::get_all_perfiles::GetAllPerfilesUseCase;
use crate::application::perfiles::get_perfil::GetPerfilUseCase;
use crate::application::perfiles::set_perfil_permisos::SetPerfilPermisosUseCase;
use crate::application::perfiles::update_perfil::UpdatePerfilUseCase;
use crate::domain::perfiles::entity::{Perfil, PerfilPermiso};
use super::error::ApiError;
use super::state::AppState;

pub fn routes() -> Router<AppState> {
    Router::new()
        .route("/perfiles", get(list).post(create))
        .route("/perfiles/{id}", get(show).put(update).delete(remove))
        .route("/perfiles/{id}/permisos", put(set_permisos))
}

async fn list(State(state): State<AppState>) -> Result<Json<Vec<Perfil>>, ApiError> {
    Ok(Json(GetAllPerfilesUseCase::new(state.perfiles).execute().await?))
}

async fn show(State(state): State<AppState>, Path(id): Path<i64>) -> Result<Json<Perfil>, ApiError> {
    Ok(Json(GetPerfilUseCase::new(state.perfiles).execute(id).await?))
}

async fn create(
    State(state): State<AppState>,
    Extension(access): Extension<Access>,
    Json(datos): Json<Perfil>,
) -> Result<(StatusCode, Json<Perfil>), ApiError> {
    let perfil = CreatePerfilUseCase::new(state.perfiles, state.permisos)
        .execute(datos, &access)
        .await?;
    Ok((StatusCode::CREATED, Json(perfil)))
}

async fn update(
    State(state): State<AppState>,
    Path(id): Path<i64>,
    Json(datos): Json<Perfil>,
) -> Result<Json<Perfil>, ApiError> {
    Ok(Json(UpdatePerfilUseCase::new(state.perfiles).execute(id, datos).await?))
}

/// Reemplaza todos los permisos del perfil con el arreglo recibido.
async fn set_permisos(
    State(state): State<AppState>,
    Extension(access): Extension<Access>,
    Path(id): Path<i64>,
    Json(permisos): Json<Vec<PerfilPermiso>>,
) -> Result<Json<Perfil>, ApiError> {
    let perfil = SetPerfilPermisosUseCase::new(state.perfiles, state.permisos)
        .execute(id, permisos, &access)
        .await?;
    Ok(Json(perfil))
}

async fn remove(State(state): State<AppState>, Path(id): Path<i64>) -> Result<StatusCode, ApiError> {
    DeletePerfilUseCase::new(state.perfiles).execute(id).await?;
    Ok(StatusCode::NO_CONTENT)
}
