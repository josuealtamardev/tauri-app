import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth";
import { usePermissions } from "../../hooks/usePermissions";
import type { Action } from "../../utils/permissions";

interface PermissionGuardProps {
  modulo: string;
  /** Acción requerida; por defecto, poder ver el módulo. */
  action?: Action;
}

/** Protege un grupo de rutas: solo entra quien tenga el permiso (o sea administrador). */
export const PermissionGuard: React.FC<PermissionGuardProps> = ({ modulo, action = "read" }) => {
  const { user } = useAuth();
  const { can } = usePermissions();

  if (!user) {
    return <Navigate to="/signin" replace />;
  }

  return can(modulo, action) ? <Outlet /> : <Navigate to="/" replace />;
};
