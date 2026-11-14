import PageMeta from "../../components/common/PageMeta";

export default function HolaSistema() {
  return (
    <>
      <PageMeta
        title="Hola Sistema"
        description="Página principal de Laboratorio Piedad."
      />
      <div className="flex min-h-screen flex-col items-center justify-center bg-white text-center dark:bg-gray-900">
        <h1 className="text-4xl font-semibold text-gray-800 dark:text-white/90">
          Hola sistema
        </h1>
        <p className="mt-2 text-gray-500 dark:text-gray-400">
          Laboratorio Piedad
        </p>
      </div>
    </>
  );
}
