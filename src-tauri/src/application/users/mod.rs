pub mod create_user;
pub mod delete_user;
pub mod get_all_users;
pub mod get_user;
pub mod update_user;

use std::collections::BTreeSet;
use std::sync::Arc;

use crate::domain::error::AppError;
use crate::domain::perfiles::repository::PerfilRepository;

/// Quita ids repetidos y comprueba que todos los perfiles existan.
pub(crate) async fn validar_perfiles(
    perfil_repository: &Arc<dyn PerfilRepository>,
    perfil_ids: Vec<i64>,
) -> Result<Vec<i64>, AppError> {
    let unicos: BTreeSet<i64> = perfil_ids.into_iter().collect();
    for id in &unicos {
        if perfil_repository.find_by_id(*id).await?.is_none() {
            return Err(AppError::NotFound(format!("El perfil {} no existe", id)));
        }
    }
    Ok(unicos.into_iter().collect())
}

pub(crate) fn validar_email(email: &str) -> Result<(), AppError> {
    if !email.contains('@') || email.starts_with('@') || email.ends_with('@') {
        return Err(AppError::Validation("El correo electrónico no es válido".to_string()));
    }
    Ok(())
}
