use std::collections::HashSet;
use std::sync::Arc;

use crate::domain::auth::access::Access;
use crate::domain::error::AppError;
use crate::domain::perfiles::entity::{Perfil, PerfilPermiso};
use crate::domain::perfiles::repository::PerfilRepository;
use crate::domain::permisos::repository::PermisoRepository;

/// Valida que no haya permisos repetidos y que todos existan. Devuelve la lista limpia.
pub async fn validar_permisos(
    permiso_repository: &Arc<dyn PermisoRepository>,
    permisos: Vec<PerfilPermiso>,
) -> Result<Vec<PerfilPermiso>, AppError> {
    let mut vistos = HashSet::new();
    let mut limpios = Vec::with_capacity(permisos.len());

    for mut p in permisos {
        if !vistos.insert(p.permiso_id) {
            return Err(AppError::Validation(format!("El permiso {} está repetido", p.permiso_id)));
        }
        let existente = permiso_repository
            .find_by_id(p.permiso_id)
            .await?
            .ok_or_else(|| AppError::NotFound(format!("El permiso {} no existe", p.permiso_id)))?;
        p.permiso_nombre = Some(existente.nombre);
        limpios.push(p);
    }
    Ok(limpios)
}

pub struct SetPerfilPermisosUseCase {
    perfil_repository: Arc<dyn PerfilRepository>,
    permiso_repository: Arc<dyn PermisoRepository>,
}

impl SetPerfilPermisosUseCase {
    pub fn new(
        perfil_repository: Arc<dyn PerfilRepository>,
        permiso_repository: Arc<dyn PermisoRepository>,
    ) -> Self {
        Self { perfil_repository, permiso_repository }
    }

    /// Cambiar los permisos de un perfil es exclusivo de los administradores.
    pub async fn execute(
        &self,
        perfil_id: i64,
        permisos: Vec<PerfilPermiso>,
        actor: &Access,
    ) -> Result<Perfil, AppError> {
        actor.require_admin("Solo un administrador puede cambiar los permisos de un perfil")?;

        if self.perfil_repository.find_by_id(perfil_id).await?.is_none() {
            return Err(AppError::NotFound("El perfil no existe".to_string()));
        }
        let permisos = validar_permisos(&self.permiso_repository, permisos).await?;
        Ok(self.perfil_repository.set_permisos(perfil_id, permisos).await?)
    }
}
