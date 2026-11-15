import type { Column } from "../../../components/tables/ReusableTable";
import TableActions from "../../../components/common/TableActions";
import type { Permiso } from "../../../types/permiso";

interface Options {
  canUpdate: boolean;
  canDelete: boolean;
  onDelete: (permiso: Permiso) => void;
}

export const getPermisoColumns = ({ canUpdate, canDelete, onDelete }: Options): Column<Permiso>[] => {
  const columns: Column<Permiso>[] = [
    { header: "ID", key: "id", sortKey: "id" },
    {
      header: "Nombre",
      sortKey: "nombre",
      key: "nombre",
      render: (permiso) => <span className="font-medium text-gray-800 dark:text-white/90">{permiso.nombre}</span>,
    },
    { header: "Descripción", key: "descripcion", sortKey: "descripcion", render: (permiso) => permiso.descripcion || "—" },
  ];

  if (canUpdate || canDelete) {
    columns.push({
      header: "Acciones",
      key: "acciones",
      render: (permiso) => (
        <TableActions
          label={permiso.nombre}
          editTo={canUpdate ? `/permisos/editar/${permiso.id}` : undefined}
          onDelete={canDelete ? () => onDelete(permiso) : undefined}
        />
      ),
    });
  }

  return columns;
};
