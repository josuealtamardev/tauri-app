use std::sync::Arc;

use crate::domain::auth::access::Access;
use crate::domain::error::AppError;
use crate::domain::perfiles::repository::PerfilRepository;
use crate::domain::services::password_service::PasswordService;
use crate::domain::time;
use crate::domain::users::entity::{UpdateUser, User};
use crate::domain::users::repository::UserRepository;
use super::{validar_email, validar_perfiles};

pub struct UpdateUserUseCase {
    user_repository: Arc<dyn UserRepository>,
    perfil_repository: Arc<dyn PerfilRepository>,
    password_service: Arc<dyn PasswordService>,
}

impl UpdateUserUseCase {
    pub fn new(
        user_repository: Arc<dyn UserRepository>,
        perfil_repository: Arc<dyn PerfilRepository>,
        password_service: Arc<dyn PasswordService>,
    ) -> Self {
        Self { user_repository, perfil_repository, password_service }
    }

    /// `actor` es quien edita: solo un administrador puede editar a otro administrador o cambiar perfiles.
    pub async fn execute(&self, id: i64, datos: UpdateUser, actor: &Access) -> Result<User, AppError> {
        let mut user = self
            .user_repository
            .find_by_id(id)
            .await?
            .ok_or_else(|| AppError::NotFound("El usuario no existe".to_string()))?;

        if Access::from_user(&user).is_admin() {
            actor.require_admin("Solo un administrador puede editar a otro administrador")?;
        }
        if datos.perfil_ids.is_some() {
            actor.require_admin("Solo un administrador puede cambiar los perfiles de un usuario")?;
        }

        if let Some(usuario) = datos.usuario {
            let usuario = usuario.trim().to_string();
            if usuario.is_empty() {
                return Err(AppError::Validation("El nombre de usuario no puede estar vacío".to_string()));
            }
            if let Some(otro) = self.user_repository.find_by_usuario(&usuario).await? {
                if otro.id != user.id {
                    return Err(AppError::Conflict("El nombre de usuario ya está registrado".to_string()));
                }
            }
            user.usuario = usuario;
        }

        if let Some(email) = datos.email {
            let email = email.trim().to_string();
            validar_email(&email)?;
            if let Some(otro) = self.user_repository.find_by_email(&email).await? {
                if otro.id != user.id {
                    return Err(AppError::Conflict("El correo electrónico ya está registrado".to_string()));
                }
            }
            user.email = email;
        }

        if let Some(name) = datos.name {
            let name = name.trim().to_string();
            if name.is_empty() {
                return Err(AppError::Validation("El nombre no puede estar vacío".to_string()));
            }
            user.name = name;
        }
        if let Some(apellido) = datos.apellido_paterno {
            let apellido = apellido.trim().to_string();
            if apellido.is_empty() {
                return Err(AppError::Validation("El apellido paterno no puede estar vacío".to_string()));
            }
            user.apellido_paterno = apellido;
        }
        if let Some(materno) = datos.apellido_materno {
            let materno = materno.trim().to_string();
            user.apellido_materno = if materno.is_empty() { None } else { Some(materno) };
        }
        if let Some(password) = datos.password {
            if password.is_empty() {
                return Err(AppError::Validation("La contraseña no puede estar vacía".to_string()));
            }
            user.password = self.password_service.hash(&password)?;
        }
        if let Some(is_activo) = datos.is_activo {
            user.is_activo = is_activo;
        }
        if datos.foto.is_some() {
            user.foto = datos.foto;
        }
        if datos.firma.is_some() {
            user.firma = datos.firma;
        }

        let perfil_ids = match datos.perfil_ids {
            Some(ids) => Some(validar_perfiles(&self.perfil_repository, ids).await?),
            None => None,
        };

        user.updated_at = Some(time::now());
        Ok(self.user_repository.update(user, perfil_ids).await?)
    }
}
