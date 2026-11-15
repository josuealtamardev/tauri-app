/**
 * Lee un token del tema (definido en src/styles/theme.css) para usarlo desde JS,
 * p. ej. en librerías que no aceptan clases (SweetAlert2, gráficas).
 *   cssVar("--color-brand-500")  ->  "#465fff"
 */
export const cssVar = (name: string, fallback = ""): string => {
  if (typeof window === "undefined") return fallback;
  const value = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  return value || fallback;
};
