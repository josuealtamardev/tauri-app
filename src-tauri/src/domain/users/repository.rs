use crate::domain::users::entity::User;
use async_trait::async_trait;

/// Todas las consultas devuelven el usuario con sus `perfiles` (y los permisos de cada uno) ya cargados.
#[async_trait]
pub trait UserRepository: Send + Sync {
    async fn create(&self, user: User, perfil_ids: Vec<i64>) -> Result<User, String>;
    async fn find_by_email(&self, email: &str) -> Result<Option<User>, String>;
    async fn find_by_usuario(&self, usuario: &str) -> Result<Option<User>, String>;
    async fn find_by_id(&self, id: i64) -> Result<Option<User>, String>;
    async fn find_all(&self) -> Result<Vec<User>, String>;
    /// Actualiza los datos del usuario; si `perfil_ids` es `Some`, reemplaza sus perfiles.
    async fn update(&self, user: User, perfil_ids: Option<Vec<i64>>) -> Result<User, String>;
    async fn delete(&self, id: i64) -> Result<bool, String>;
}
