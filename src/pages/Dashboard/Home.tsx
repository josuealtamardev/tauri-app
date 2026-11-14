import PageMeta from "../../components/common/PageMeta";

export default function Home() {
  return (
    <>
      <PageMeta
        title="Inicio"
        description="Pantalla de inicio de Laboratorio Piedad."
      />
      <div className="flex min-h-[60vh] flex-col items-center justify-center text-center">
        <h1 className="text-3xl font-semibold text-gray-800 dark:text-white/90">
          Bienvenido a Laboratorio Piedad
        </h1>
        <p className="mt-2 text-gray-500 dark:text-gray-400">
          Pantalla de inicio
        </p>
      </div>
    </>
  );
}
