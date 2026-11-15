import PageMeta from "../../components/common/PageMeta";
import { useAuth } from "../../hooks/useAuth";
import { formatFullName } from "../../utils/formatters";

export default function Home() {
  const { user } = useAuth();

  const nombre = formatFullName(user);
  const perfiles = user?.perfiles?.map((p) => p.nombre).join(", ");

  return (
    <>
      <PageMeta
        title="Bienvenido"
        description="Pantalla de bienvenida de Laboratorio Piedad."
      />
      <div className="flex min-h-[60vh] flex-col items-center justify-center text-center">
        <h1 className="text-3xl font-semibold text-gray-800 dark:text-white/90">
          ¡Bienvenido{nombre ? `, ${nombre}` : ""}!
        </h1>
        <p className="mt-2 text-gray-500 dark:text-gray-400">
          Laboratorio Piedad
        </p>
        {perfiles && (
          <p className="mt-1 text-sm capitalize text-gray-400 dark:text-gray-500">
            Perfil: {perfiles}
          </p>
        )}
      </div>
    </>
  );
}
