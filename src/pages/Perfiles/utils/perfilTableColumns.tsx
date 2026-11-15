import type { Column } from "../../../components/tables/ReusableTable";
import TableActions from "../../../components/common/TableActions";
import Badge from "../../../components/ui/badge/Badge";
import type { Perfil } from "../../../types/perfil";

interface Options {
  canUpdate: boolean;
  canDelete: boolean;
  onDelete: (perfil: Perfil) => void;
}

export const getPerfilColumns = ({ canUpdate, canDelete, onDelete }: Options): Column<Perfil>[] => {
  const columns: Column<Perfil>[] = [
    { header: "ID", key: "id", sortKey: "id" },
    {
      header: "Nombre",
      sortKey: "nombre",
      key: "nombre",
      render: (perfil) => <span className="font-medium text-gray-800 dark:text-white/90">{perfil.nombre}</span>,
    },
    { header: "Descripción", key: "descripcion", sortKey: "descripcion", render: (perfil) => perfil.descripcion || "—" },
    {
      header: "Módulos con acceso",
      sortKey: "modulos",
      key: "permisos",
      render: (perfil) => (
        <Badge size="sm" color={perfil.permisos?.length ? "primary" : "light"}>
          {perfil.permisos?.length ?? 0}
        </Badge>
      ),
    },
  ];

  if (canUpdate || canDelete) {
    columns.push({
      header: "Acciones",
      key: "acciones",
      render: (perfil) => (
        <TableActions
          label={perfil.nombre}
          editTo={canUpdate ? `/perfiles/editar/${perfil.id}` : undefined}
          onDelete={canDelete ? () => onDelete(perfil) : undefined}
        />
      ),
    });
  }

  return columns;
};
