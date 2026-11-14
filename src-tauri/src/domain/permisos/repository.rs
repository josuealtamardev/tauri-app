use async_trait::async_trait;
use crate::domain::permisos::entity::Permiso;

#[async_trait]
pub trait PermisoRepository: Send + Sync {
    async fn create(&self, permiso: Permiso) -> Result<Permiso, String>;
    async fn find_by_id(&self, id: i64) -> Result<Option<Permiso>, String>;
    async fn find_by_nombre(&self, nombre: &str) -> Result<Option<Permiso>, String>;
    async fn find_all(&self) -> Result<Vec<Permiso>, String>;
    async fn update(&self, permiso: Permiso) -> Result<Permiso, String>;
    /// Devuelve `true` si se eliminó una fila.
    async fn delete(&self, id: i64) -> Result<bool, String>;
}
