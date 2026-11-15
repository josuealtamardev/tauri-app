use std::fmt;

/// Error de negocio con categoría; la capa de presentación lo traduce a un código HTTP.
#[derive(Debug, Clone)]
pub enum AppError {
    Validation(String),
    NotFound(String),
    Conflict(String),
    Unauthorized(String),
    /// Sesión válida pero sin permiso para la operación.
    Forbidden(String),
    Internal(String),
}

impl fmt::Display for AppError {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        match self {
            AppError::Validation(m)
            | AppError::NotFound(m)
            | AppError::Conflict(m)
            | AppError::Unauthorized(m)
            | AppError::Forbidden(m)
            | AppError::Internal(m) => write!(f, "{}", m),
        }
    }
}

impl std::error::Error for AppError {}

/// Los repositorios devuelven `String`; al propagarlos con `?` se consideran errores internos.
impl From<String> for AppError {
    fn from(message: String) -> Self {
        AppError::Internal(message)
    }
}

/// Permite usar `?` desde casos de uso antiguos que aún devuelven `Result<_, String>`.
impl From<AppError> for String {
    fn from(error: AppError) -> Self {
        error.to_string()
    }
}
