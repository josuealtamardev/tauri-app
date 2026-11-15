//! API REST (Axum). Todas las rutas cuelgan de `/api`; salvo `/api/health` y `/api/auth/login`, exigen un JWT.
//! Los módulos `usuarios`, `perfiles` y `permisos` además exigen el permiso correspondiente
//! (o el permiso `administrador`, que lo permite todo).
pub mod auth_routes;
pub mod error;
pub mod middleware;
pub mod perfiles_routes;
pub mod permisos_routes;
pub mod state;
pub mod usuarios_routes;

use axum::http::{header, HeaderValue, Method};
use axum::middleware::from_fn_with_state;
use axum::routing::get;
use axum::Router;
use tower_http::cors::{AllowOrigin, CorsLayer};

use crate::domain::auth::access::{MODULO_PERFILES, MODULO_PERMISOS, MODULO_USUARIOS};
use middleware::{authorize, ModuleGuard};
pub use state::AppState;

fn cors() -> CorsLayer {
    // Origen del front en desarrollo (Vite) y de la ventana de Tauri en Windows/macOS/Linux.
    let origins = [
        "http://localhost:1420",
        "http://127.0.0.1:1420",
        "http://tauri.localhost",
        "https://tauri.localhost",
        "tauri://localhost",
    ]
    .into_iter()
    .map(HeaderValue::from_static)
    .collect::<Vec<_>>();

    CorsLayer::new()
        .allow_origin(AllowOrigin::list(origins))
        .allow_methods([Method::GET, Method::POST, Method::PUT, Method::DELETE, Method::OPTIONS])
        .allow_headers([header::AUTHORIZATION, header::CONTENT_TYPE])
        .allow_credentials(true)
}

/// Protege un grupo de rutas con el permiso del módulo indicado.
fn guarded(routes: Router<AppState>, modulo: &'static str) -> Router<AppState> {
    routes.layer(from_fn_with_state(ModuleGuard(modulo), authorize))
}

pub fn build_router(state: AppState) -> Router {
    let protected = Router::new()
        .merge(auth_routes::protected_routes())
        .merge(guarded(permisos_routes::routes(), MODULO_PERMISOS))
        .merge(guarded(perfiles_routes::routes(), MODULO_PERFILES))
        .merge(guarded(usuarios_routes::routes(), MODULO_USUARIOS))
        .layer(from_fn_with_state(state.clone(), middleware::require_auth));

    let public = Router::new()
        .route("/health", get(|| async { "ok" }))
        .merge(auth_routes::public_routes());

    Router::new()
        .nest("/api", public.merge(protected))
        .layer(cors())
        .with_state(state)
}
