//! Pruebas de integración de la API REST: se monta el router real sobre una base SQLite temporal.
use std::path::PathBuf;
use std::sync::atomic::{AtomicUsize, Ordering};
use std::sync::{Arc, Mutex};

use axum::body::{to_bytes, Body};
use axum::http::{Request, StatusCode};
use axum::Router;
use serde_json::{json, Value};
use tower::ServiceExt;

use tauri_app_lib::domain::perfiles::entity::{Perfil, PerfilPermiso};
use tauri_app_lib::domain::permisos::entity::Permiso;
use tauri_app_lib::domain::perfiles::repository::PerfilRepository;
use tauri_app_lib::domain::permisos::repository::PermisoRepository;
use tauri_app_lib::domain::services::password_service::PasswordService;
use tauri_app_lib::domain::users::entity::User;
use tauri_app_lib::domain::users::repository::UserRepository;
use tauri_app_lib::infrastructure::database::connection::open_connection;
use tauri_app_lib::infrastructure::database::schema::init_schema;
use tauri_app_lib::infrastructure::database::sqlite_perfil_repository::SqlitePerfilRepository;
use tauri_app_lib::infrastructure::database::sqlite_permiso_repository::SqlitePermisoRepository;
use tauri_app_lib::infrastructure::database::sqlite_user_repository::SqliteUserRepository;
use tauri_app_lib::infrastructure::security::bcrypt_service::BcryptService;
use tauri_app_lib::infrastructure::security::jwt_service::JwtService;
use tauri_app_lib::presentation::http::{build_router, AppState};

const PASSWORD: &str = "Clave1234";

static COUNTER: AtomicUsize = AtomicUsize::new(0);

/// API lista para probar, con su base de datos temporal (se borra al soltarla).
struct TestApp {
    router: Router,
    db: PathBuf,
}

impl Drop for TestApp {
    fn drop(&mut self) {
        for suffix in ["", "-wal", "-shm"] {
            let _ = std::fs::remove_file(format!("{}{}", self.db.display(), suffix));
        }
    }
}

fn permiso(nombre: &str) -> Permiso {
    Permiso { id: None, nombre: nombre.into(), descripcion: None, created_at: None, updated_at: None }
}

fn pp(permiso_id: i64, r: bool, c: bool, u: bool, d: bool) -> PerfilPermiso {
    PerfilPermiso { permiso_id, permiso_nombre: None, is_read: r, is_create: c, is_update: u, is_delete: d }
}

fn nuevo_user(usuario: &str, password_hash: &str, activo: bool) -> User {
    User {
        id: None,
        usuario: usuario.into(),
        name: usuario.into(),
        apellido_paterno: "Prueba".into(),
        apellido_materno: None,
        email: format!("{}@example.com", usuario.to_lowercase()),
        email_verified_at: None,
        password: password_hash.into(),
        is_activo: activo,
        foto: None,
        firma: None,
        remember_token: None,
        created_at: None,
        updated_at: None,
        perfiles: vec![],
    }
}

/// Datos de prueba:
/// - permisos: 1 administrador, 2 permisos, 3 perfiles, 4 usuarios
/// - perfiles: 1 administrador (todo), 2 gerente (usuarios: leer + actualizar)
/// - usuarios: 1 ADMIN, 2 GERENTE, 3 INACTIVO (perfil gerente, desactivado)
async fn test_app() -> TestApp {
    let db = std::env::temp_dir().join(format!(
        "lab_piedad_test_{}_{}.db",
        std::process::id(),
        COUNTER.fetch_add(1, Ordering::SeqCst)
    ));
    let conn = open_connection(&db).unwrap();
    init_schema(&conn).unwrap();

    let permisos = SqlitePermisoRepository { connection: Mutex::new(conn) };
    let perfiles = SqlitePerfilRepository { connection: Mutex::new(open_connection(&db).unwrap()) };
    let users = SqliteUserRepository { connection: Mutex::new(open_connection(&db).unwrap()) };
    let passwords = BcryptService;

    for nombre in ["administrador", "permisos", "perfiles", "usuarios"] {
        permisos.create(permiso(nombre)).await.unwrap();
    }
    let perfil = |nombre: &str, permisos: Vec<PerfilPermiso>| Perfil {
        id: None,
        nombre: nombre.into(),
        descripcion: None,
        created_at: None,
        updated_at: None,
        permisos,
    };
    perfiles
        .create(perfil(
            "administrador",
            vec![pp(1, true, true, true, true), pp(2, true, true, true, true), pp(3, true, true, true, true), pp(4, true, true, true, true)],
        ))
        .await
        .unwrap();
    perfiles.create(perfil("gerente", vec![pp(4, true, false, true, false)])).await.unwrap();

    let hash = passwords.hash(PASSWORD).unwrap();
    users.create(nuevo_user("ADMIN", &hash, true), vec![1]).await.unwrap();
    users.create(nuevo_user("GERENTE", &hash, true), vec![2]).await.unwrap();
    users.create(nuevo_user("INACTIVO", &hash, false), vec![2]).await.unwrap();

    let state = AppState {
        users: Arc::new(users),
        perfiles: Arc::new(perfiles),
        permisos: Arc::new(permisos),
        passwords: Arc::new(passwords),
        tokens: Arc::new(JwtService::new("secreto-de-pruebas-0123456789-0123456789".to_string())),
    };
    TestApp { router: build_router(state), db }
}

impl TestApp {
    async fn call(&self, method: &str, uri: &str, token: Option<&str>, body: Option<Value>) -> (StatusCode, Value) {
        let mut builder = Request::builder().method(method).uri(format!("/api{}", uri));
        if let Some(token) = token {
            builder = builder.header("Authorization", format!("Bearer {}", token));
        }
        let request = match body {
            Some(body) => builder.header("Content-Type", "application/json").body(Body::from(body.to_string())),
            None => builder.body(Body::empty()),
        }
        .unwrap();

        let response = self.router.clone().oneshot(request).await.unwrap();
        let status = response.status();
        let bytes = to_bytes(response.into_body(), usize::MAX).await.unwrap();
        let json = serde_json::from_slice(&bytes).unwrap_or(Value::Null);
        (status, json)
    }

    async fn login(&self, login: &str) -> String {
        let (status, body) = self.call("POST", "/auth/login", None, Some(json!({ "login": login, "password": PASSWORD }))).await;
        assert_eq!(status, StatusCode::OK, "login de {} falló: {}", login, body);
        body["access_token"].as_str().unwrap().to_string()
    }
}

#[tokio::test]
async fn health_es_publico() {
    let app = test_app().await;
    let request = Request::builder().uri("/api/health").body(Body::empty()).unwrap();
    let response = app.router.clone().oneshot(request).await.unwrap();
    assert_eq!(response.status(), StatusCode::OK);
}

#[tokio::test]
async fn login_devuelve_token_perfiles_y_permisos_sin_contrasena() {
    let app = test_app().await;
    let (status, body) = app.call("POST", "/auth/login", None, Some(json!({ "login": "admin", "password": PASSWORD }))).await;

    assert_eq!(status, StatusCode::OK);
    assert!(body["access_token"].as_str().unwrap().len() > 20);
    assert_eq!(body["user"]["usuario"], "ADMIN");
    assert_eq!(body["user"]["perfiles"][0]["nombre"], "administrador");
    assert_eq!(body["user"]["perfiles"][0]["permisos"].as_array().unwrap().len(), 4);
    assert!(body["user"].get("password").is_none(), "la contraseña no debe salir en la respuesta");
}

#[tokio::test]
async fn login_acepta_correo_y_alias_email() {
    let app = test_app().await;
    let (status, _) = app.call("POST", "/auth/login", None, Some(json!({ "email": "admin@example.com", "password": PASSWORD }))).await;
    assert_eq!(status, StatusCode::OK);
}

#[tokio::test]
async fn login_rechaza_credenciales_incorrectas_y_cuentas_inactivas() {
    let app = test_app().await;

    let (status, body) = app.call("POST", "/auth/login", None, Some(json!({ "login": "ADMIN", "password": "mala" }))).await;
    assert_eq!(status, StatusCode::UNAUTHORIZED);
    assert_eq!(body["error"], "Credenciales incorrectas");

    let (status, _) = app.call("POST", "/auth/login", None, Some(json!({ "login": "NOEXISTE", "password": PASSWORD }))).await;
    assert_eq!(status, StatusCode::UNAUTHORIZED);

    let (status, body) = app.call("POST", "/auth/login", None, Some(json!({ "login": "INACTIVO", "password": PASSWORD }))).await;
    assert_eq!(status, StatusCode::UNAUTHORIZED);
    assert_eq!(body["error"], "Este usuario se encuentra inactivo.");

    // Una contraseña mala no debe revelar que la cuenta está inactiva.
    let (_, body) = app.call("POST", "/auth/login", None, Some(json!({ "login": "INACTIVO", "password": "mala" }))).await;
    assert_eq!(body["error"], "Credenciales incorrectas");
}

#[tokio::test]
async fn las_rutas_protegidas_exigen_un_token_valido() {
    let app = test_app().await;
    for uri in ["/usuarios", "/perfiles", "/permisos", "/auth/renew"] {
        let method = if uri == "/auth/renew" { "POST" } else { "GET" };
        let (status, _) = app.call(method, uri, None, None).await;
        assert_eq!(status, StatusCode::UNAUTHORIZED, "{} sin token", uri);
        let (status, _) = app.call(method, uri, Some("token-falso"), None).await;
        assert_eq!(status, StatusCode::UNAUTHORIZED, "{} con token falso", uri);
    }
}

#[tokio::test]
async fn renew_entrega_un_token_nuevo() {
    let app = test_app().await;
    let token = app.login("ADMIN").await;
    let (status, body) = app.call("POST", "/auth/renew", Some(&token), None).await;
    assert_eq!(status, StatusCode::OK);
    assert_eq!(body["user"]["usuario"], "ADMIN");
}

#[tokio::test]
async fn el_administrador_accede_a_todos_los_modulos() {
    let app = test_app().await;
    let token = app.login("ADMIN").await;

    for (uri, esperados) in [("/usuarios", 3), ("/perfiles", 2), ("/permisos", 4)] {
        let (status, body) = app.call("GET", uri, Some(&token), None).await;
        assert_eq!(status, StatusCode::OK, "{}", uri);
        assert_eq!(body.as_array().unwrap().len(), esperados, "{}", uri);
    }
}

#[tokio::test]
async fn el_gerente_solo_accede_al_modulo_usuarios() {
    let app = test_app().await;
    let token = app.login("GERENTE").await;

    let (status, _) = app.call("GET", "/usuarios", Some(&token), None).await;
    assert_eq!(status, StatusCode::OK);

    for uri in ["/perfiles", "/permisos"] {
        let (status, body) = app.call("GET", uri, Some(&token), None).await;
        assert_eq!(status, StatusCode::FORBIDDEN, "{}", uri);
        assert!(body["error"].as_str().unwrap().contains("No tienes permiso"));
    }
}

#[tokio::test]
async fn el_gerente_respeta_las_banderas_crear_y_eliminar() {
    let app = test_app().await;
    let token = app.login("GERENTE").await;

    let nuevo = json!({ "usuario": "NUEVO", "name": "N", "apellido_paterno": "P", "email": "n@example.com", "password": "Clave1234" });
    let (status, _) = app.call("POST", "/usuarios", Some(&token), Some(nuevo)).await;
    assert_eq!(status, StatusCode::FORBIDDEN, "sin permiso de crear");

    let (status, _) = app.call("DELETE", "/usuarios/3", Some(&token), None).await;
    assert_eq!(status, StatusCode::FORBIDDEN, "sin permiso de eliminar");

    let (status, body) = app.call("PUT", "/usuarios/3", Some(&token), Some(json!({ "name": "Editado" }))).await;
    assert_eq!(status, StatusCode::OK, "con permiso de actualizar");
    assert_eq!(body["name"], "Editado");
}

#[tokio::test]
async fn el_gerente_no_puede_escalar_privilegios() {
    let app = test_app().await;
    let token = app.login("GERENTE").await;

    // Asignarse perfiles (p. ej. administrador).
    let (status, _) = app.call("PUT", "/usuarios/2", Some(&token), Some(json!({ "perfil_ids": [1] }))).await;
    assert_eq!(status, StatusCode::FORBIDDEN);

    // Editar a un administrador.
    let (status, _) = app.call("PUT", "/usuarios/1", Some(&token), Some(json!({ "name": "hack" }))).await;
    assert_eq!(status, StatusCode::FORBIDDEN);

    // Cambiar los permisos de un perfil.
    let (status, _) = app.call("PUT", "/perfiles/2/permisos", Some(&token), Some(json!([{ "permiso_id": 1, "is_read": true }]))).await;
    assert_eq!(status, StatusCode::FORBIDDEN);
}

#[tokio::test]
async fn el_admin_crea_usuarios_con_perfil_y_sin_exponer_la_contrasena() {
    let app = test_app().await;
    let token = app.login("ADMIN").await;

    let nuevo = json!({
        "usuario": "NUEVO", "name": "Nuevo", "apellido_paterno": "Gómez",
        "email": "nuevo@example.com", "password": "Otra12345", "perfil_ids": [2, 2]
    });
    let (status, body) = app.call("POST", "/usuarios", Some(&token), Some(nuevo)).await;

    assert_eq!(status, StatusCode::CREATED, "{}", body);
    assert_eq!(body["apellido_paterno"], "Gómez");
    assert_eq!(body["perfiles"].as_array().unwrap().len(), 1, "los perfiles repetidos se unifican");
    assert!(body.get("password").is_none());

    // El nuevo usuario ya puede iniciar sesión con su contraseña.
    let (status, _) = app.call("POST", "/auth/login", None, Some(json!({ "login": "nuevo", "password": "Otra12345" }))).await;
    assert_eq!(status, StatusCode::OK);
}

#[tokio::test]
async fn no_permite_usuarios_duplicados_ni_perfiles_inexistentes() {
    let app = test_app().await;
    let token = app.login("ADMIN").await;
    let base = |usuario: &str, email: &str| json!({
        "usuario": usuario, "name": "N", "apellido_paterno": "P", "email": email, "password": "Clave1234"
    });

    let (status, _) = app.call("POST", "/usuarios", Some(&token), Some(base("admin", "otro@example.com"))).await;
    assert_eq!(status, StatusCode::CONFLICT, "usuario repetido (sin distinguir mayúsculas)");

    let (status, _) = app.call("POST", "/usuarios", Some(&token), Some(base("OTRO", "ADMIN@example.com"))).await;
    assert_eq!(status, StatusCode::CONFLICT, "correo repetido");

    let mut con_perfil = base("OTRO", "otro@example.com");
    con_perfil["perfil_ids"] = json!([99]);
    let (status, _) = app.call("POST", "/usuarios", Some(&token), Some(con_perfil)).await;
    assert_eq!(status, StatusCode::NOT_FOUND, "perfil inexistente");
}

#[tokio::test]
async fn protecciones_del_administrador() {
    let app = test_app().await;
    let token = app.login("ADMIN").await;

    let (status, _) = app.call("DELETE", "/usuarios/1", Some(&token), None).await;
    assert_eq!(status, StatusCode::BAD_REQUEST, "no puede eliminarse a sí mismo");

    let (status, _) = app.call("DELETE", "/perfiles/1", Some(&token), None).await;
    assert_eq!(status, StatusCode::BAD_REQUEST, "el perfil administrador no se elimina");

    let (status, _) = app.call("DELETE", "/permisos/1", Some(&token), None).await;
    assert_eq!(status, StatusCode::BAD_REQUEST, "el permiso administrador no se elimina");

    let (status, _) = app.call("PUT", "/perfiles/1", Some(&token), Some(json!({ "nombre": "otro" }))).await;
    assert_eq!(status, StatusCode::BAD_REQUEST, "el perfil administrador no se renombra");
}

#[tokio::test]
async fn crud_de_perfiles_y_permisos() {
    let app = test_app().await;
    let token = app.login("ADMIN").await;

    let (status, creado) = app
        .call("POST", "/perfiles", Some(&token), Some(json!({
            "nombre": "compras", "descripcion": "Compras",
            "permisos": [{ "permiso_id": 4, "is_read": true }]
        })))
        .await;
    assert_eq!(status, StatusCode::CREATED, "{}", creado);
    let id = creado["id"].as_i64().unwrap();
    assert_eq!(creado["permisos"][0]["permiso_nombre"], "usuarios");

    let (status, _) = app.call("POST", "/perfiles", Some(&token), Some(json!({ "nombre": "compras" }))).await;
    assert_eq!(status, StatusCode::CONFLICT);

    let (status, body) = app
        .call("PUT", &format!("/perfiles/{}/permisos", id), Some(&token), Some(json!([
            { "permiso_id": 3, "is_read": true, "is_update": true }
        ])))
        .await;
    assert_eq!(status, StatusCode::OK);
    assert_eq!(body["permisos"].as_array().unwrap().len(), 1, "los permisos se reemplazan por completo");
    assert_eq!(body["permisos"][0]["permiso_nombre"], "perfiles");

    let (status, _) = app.call("PUT", &format!("/perfiles/{}/permisos", id), Some(&token), Some(json!([{ "permiso_id": 99 }]))).await;
    assert_eq!(status, StatusCode::NOT_FOUND, "permiso inexistente");

    let (status, _) = app.call("DELETE", &format!("/perfiles/{}", id), Some(&token), None).await;
    assert_eq!(status, StatusCode::NO_CONTENT);
    let (status, _) = app.call("GET", &format!("/perfiles/{}", id), Some(&token), None).await;
    assert_eq!(status, StatusCode::NOT_FOUND);

    let (status, creado) = app.call("POST", "/permisos", Some(&token), Some(json!({ "nombre": "almacenes" }))).await;
    assert_eq!(status, StatusCode::CREATED);
    let (status, _) = app.call("POST", "/permisos", Some(&token), Some(json!({ "nombre": "almacenes" }))).await;
    assert_eq!(status, StatusCode::CONFLICT);
    let (status, _) = app.call("DELETE", &format!("/permisos/{}", creado["id"]), Some(&token), None).await;
    assert_eq!(status, StatusCode::NO_CONTENT);
}

#[tokio::test]
async fn al_desactivar_a_un_usuario_su_token_deja_de_valer() {
    let app = test_app().await;
    let admin = app.login("ADMIN").await;
    let gerente = app.login("GERENTE").await;

    let (status, _) = app.call("GET", "/usuarios", Some(&gerente), None).await;
    assert_eq!(status, StatusCode::OK);

    let (status, _) = app.call("PUT", "/usuarios/2", Some(&admin), Some(json!({ "is_activo": false }))).await;
    assert_eq!(status, StatusCode::OK);

    let (status, body) = app.call("GET", "/usuarios", Some(&gerente), None).await;
    assert_eq!(status, StatusCode::UNAUTHORIZED, "{}", body);
}
