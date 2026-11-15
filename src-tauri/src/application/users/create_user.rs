use std::sync::Arc;

use crate::domain::auth::access::Access;
use crate::domain::error::AppError;
use crate::domain::perfiles::repository::PerfilRepository;
use crate::domain::services::password_service::PasswordService;
use crate::domain::time;
use crate::domain::users::entity::{NewUser, User};
use crate::domain::users::repository::UserRepository;
use super::{validar_email, validar_perfiles};

pub struct CreateUserUseCase {
    user_repository: Arc<dyn UserRepository>,
    perfil_repository: Arc<dyn PerfilRepository>,
    password_service: Arc<dyn PasswordService>,
}

impl CreateUserUseCase {
    pub fn new(
        user_repository: Arc<dyn UserRepository>,
        perfil_repository: Arc<dyn PerfilRepository>,
        password_service: Arc<dyn PasswordService>,
    ) -> Self {
        Self { user_repository, perfil_repository, password_service }
    }

    /// `actor` es quien crea el usuario: solo un administrador puede asignarle perfiles.
    pub async fn execute(&self, datos: NewUser, actor: &Access) -> Result<User, AppError> {
        if !datos.perfil_ids.is_empty() {
            actor.require_admin("Solo un administrador puede asignar perfiles a un usuario")?;
        }

        let usuario = datos.usuario.trim().to_string();
        let name = datos.name.trim().to_string();
        let apellido_paterno = datos.apellido_paterno.trim().to_string();
        let email = datos.email.trim().to_string();

        if usuario.is_empty() || name.is_empty() || apellido_paterno.is_empty() {
            return Err(AppError::Validation("Usuario, nombre y apellido paterno son requeridos".to_string()));
        }
        if email.is_empty() || datos.password.is_empty() {
            return Err(AppError::Validation("El email y la contraseña son requeridos".to_string()));
        }
        validar_email(&email)?;

        if self.user_repository.find_by_usuario(&usuario).await?.is_some() {
            return Err(AppError::Conflict("El nombre de usuario ya está registrado".to_string()));
        }
        if self.user_repository.find_by_email(&email).await?.is_some() {
            return Err(AppError::Conflict("El correo electrónico ya está registrado".to_string()));
        }

        let perfil_ids = validar_perfiles(&self.perfil_repository, datos.perfil_ids).await?;
        let password = self.password_service.hash(&datos.password)?;

        let now = time::now();
        let user = User {
            id: None,
            usuario,
            name,
            apellido_paterno,
            apellido_materno: datos.apellido_materno.map(|s| s.trim().to_string()).filter(|s| !s.is_empty()),
            email,
            email_verified_at: None,
            password,
            is_activo: datos.is_activo,
            foto: datos.foto,
            firma: datos.firma,
            remember_token: None,
            created_at: Some(now.clone()),
            updated_at: Some(now),
            perfiles: Vec::new(),
        };

        Ok(self.user_repository.create(user, perfil_ids).await?)
    }
}
