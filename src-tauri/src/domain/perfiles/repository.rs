use async_trait::async_trait;
use crate::domain::perfiles::entity::{Perfil, PerfilPermiso};

#[async_trait]
pub trait PerfilRepository: Send + Sync {
    /// Crea el perfil junto con los permisos que traiga en `perfil.permisos`.
    async fn create(&self, perfil: Perfil) -> Result<Perfil, String>;
    async fn find_by_nombre(&self, nombre: &str) -> Result<Option<Perfil>, String>;
    async fn find_by_id(&self, id: i64) -> Result<Option<Perfil>, String>;
    async fn find_all(&self) -> Result<Vec<Perfil>, String>;
    /// Actualiza solo `nombre` y `descripcion`; los permisos se cambian con `set_permisos`.
    async fn update(&self, perfil: Perfil) -> Result<Perfil, String>;
    /// Reemplaza por completo los permisos del perfil.
    async fn set_permisos(&self, perfil_id: i64, permisos: Vec<PerfilPermiso>) -> Result<Perfil, String>;
    async fn delete(&self, id: i64) -> Result<bool, String>;
}
