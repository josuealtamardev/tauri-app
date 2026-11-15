use std::sync::Arc;

use crate::domain::auth::access::Access;
use crate::domain::error::AppError;
use crate::domain::perfiles::entity::Perfil;
use crate::domain::perfiles::repository::PerfilRepository;
use crate::domain::permisos::repository::PermisoRepository;
use crate::domain::time;
use super::set_perfil_permisos::validar_permisos;

pub struct CreatePerfilUseCase {
    perfil_repository: Arc<dyn PerfilRepository>,
    permiso_repository: Arc<dyn PermisoRepository>,
}

impl CreatePerfilUseCase {
    pub fn new(
        perfil_repository: Arc<dyn PerfilRepository>,
        permiso_repository: Arc<dyn PermisoRepository>,
    ) -> Self {
        Self { perfil_repository, permiso_repository }
    }

    /// Asignar permisos a un perfil es exclusivo de los administradores.
    pub async fn execute(&self, mut perfil: Perfil, actor: &Access) -> Result<Perfil, AppError> {
        if !perfil.permisos.is_empty() {
            actor.require_admin("Solo un administrador puede asignar permisos a un perfil")?;
        }

        perfil.nombre = perfil.nombre.trim().to_string();
        if perfil.nombre.is_empty() {
            return Err(AppError::Validation("El nombre del perfil es requerido".to_string()));
        }

        if self.perfil_repository.find_by_nombre(&perfil.nombre).await?.is_some() {
            return Err(AppError::Conflict("El nombre de este perfil ya se encuentra registrado".to_string()));
        }

        perfil.permisos = validar_permisos(&self.permiso_repository, std::mem::take(&mut perfil.permisos)).await?;

        let now = time::now();
        perfil.id = None;
        perfil.created_at = Some(now.clone());
        perfil.updated_at = Some(now);

        Ok(self.perfil_repository.create(perfil).await?)
    }
}
