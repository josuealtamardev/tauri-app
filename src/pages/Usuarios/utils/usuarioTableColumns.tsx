import type { Column } from "../../../components/tables/ReusableTable";
import TableActions from "../../../components/common/TableActions";
import Badge from "../../../components/ui/badge/Badge";
import type { Usuario } from "../../../types/usuario";
import { formatFullName } from "../../../utils/formatters";

interface Options {
  canUpdate: boolean;
  canDelete: boolean;
  onDelete: (usuario: Usuario) => void;
  /** Usuario con sesión iniciada: no puede eliminarse a sí mismo. */
  currentUserId?: number;
}

export const getUsuarioColumns = ({ canUpdate, canDelete, onDelete, currentUserId }: Options): Column<Usuario>[] => {
  const columns: Column<Usuario>[] = [
    { header: "Usuario", key: "usuario", sortKey: "usuario", render: (u) => <span className="font-medium text-gray-800 dark:text-white/90">{u.usuario}</span> },
    { header: "Nombre", key: "name", sortKey: "nombre", render: (u) => formatFullName(u) },
    { header: "Correo", key: "email", sortKey: "email" },
    {
      header: "Perfiles",
      key: "perfiles",
      render: (u) =>
        u.perfiles.length ? (
          <div className="flex flex-wrap gap-1">
            {u.perfiles.map((perfil) => (
              <Badge key={perfil.id} size="sm" color="primary">
                {perfil.nombre}
              </Badge>
            ))}
          </div>
        ) : (
          "—"
        ),
    },
    {
      header: "Estado",
      sortKey: "estado",
      key: "is_activo",
      render: (u) => (
        <Badge size="sm" color={u.is_activo ? "success" : "error"}>
          {u.is_activo ? "Activo" : "Inactivo"}
        </Badge>
      ),
    },
  ];

  if (canUpdate || canDelete) {
    columns.push({
      header: "Acciones",
      key: "acciones",
      render: (u) => (
        <TableActions
          label={u.usuario}
          editTo={canUpdate ? `/usuarios/editar/${u.id}` : undefined}
          onDelete={canDelete && u.id !== currentUserId ? () => onDelete(u) : undefined}
        />
      ),
    });
  }

  return columns;
};
