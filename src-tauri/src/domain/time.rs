/// Fecha/hora actual (UTC) con el mismo formato que usa la base de datos original: `YYYY-MM-DD HH:MM:SS`.
pub fn now() -> String {
    chrono::Utc::now().format("%Y-%m-%d %H:%M:%S").to_string()
}
