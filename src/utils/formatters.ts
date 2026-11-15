import type { User } from "../types/auth/User";

const capitalize = (word: string) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase();

/** Nombre completo del usuario con cada palabra en mayúscula inicial. */
export const formatFullName = (user: User | null | undefined): string => {
  if (!user) return "";

  return [user.name, user.apellido_paterno, user.apellido_materno]
    .filter((part): part is string => Boolean(part))
    .map((part) => part.split(/\s+/).map(capitalize).join(" "))
    .join(" ");
};
