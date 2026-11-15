import { useMemo } from "react";
import { useAuth } from "./useAuth";
import { getAccess } from "../utils/permissions";

/** Permisos del usuario autenticado: `can("usuarios", "update")`, `isAdmin`. */
export const usePermissions = () => {
  const { user } = useAuth();
  return useMemo(() => getAccess(user), [user]);
};
