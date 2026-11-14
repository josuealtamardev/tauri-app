use crate::domain::users::repository::UserRepository;
use crate::domain::services::password_service::PasswordService;
use crate::domain::services::token_service::TokenService;
use crate::domain::auth::response::LoginResponse;
use std::sync::Arc;

pub struct LoginUserUseCase {
    user_repository: Arc<dyn UserRepository>,
    password_service: Arc<dyn PasswordService>,
    token_service: Arc<dyn TokenService>,
}

impl LoginUserUseCase {
    pub fn new(
        user_repository: Arc<dyn UserRepository>,
        password_service: Arc<dyn PasswordService>,
        token_service: Arc<dyn TokenService>,
    ) -> Self {
        Self { user_repository, password_service, token_service }
    }

    /// `login` puede ser el correo electrónico o el nombre de usuario.
    pub async fn execute(&self, login: &str, password: &str) -> Result<LoginResponse, String> {
        let login = login.trim();
        if login.is_empty() || password.is_empty() {
            return Err("El usuario/correo y la contraseña son requeridos".to_string());
        }

        let user = match self.user_repository.find_by_email(login).await? {
            Some(u) => Some(u),
            None => self.user_repository.find_by_usuario(login).await?,
        };

        let user = match user {
            Some(u) => u,
            None => return Err("Credenciales incorrectas".to_string()),
        };

        // Se verifica la contraseña antes que el estado para no revelar si la cuenta existe.
        if !self.password_service.verify(password, &user.password)? {
            return Err("Credenciales incorrectas".to_string());
        }

        if !user.is_activo {
            return Err("Este usuario se encuentra inactivo.".to_string());
        }

        let user_id = user.id.ok_or("Error interno: Usuario sin ID asignado")?;
        let access_token = self.token_service.generate_token(user_id, &user.email)?;

        Ok(LoginResponse { user, access_token })
    }
}
