import React from "react";
import GridShape from "../../components/common/GridShape";
import ThemeTogglerTwo from "../../components/common/ThemeTogglerTwo";
import BrandMark from "../../components/common/BrandMark";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="relative bg-white z-1 dark:bg-gray-900">
      <div className="relative flex flex-col justify-center w-full min-h-screen py-10 lg:flex-row lg:py-0 dark:bg-gray-900">
        {children}

        {/* Panel de marca (solo en pantallas grandes) */}
        <div className="relative hidden w-full overflow-hidden lg:flex lg:w-1/2 items-center justify-center bg-brand-950 dark:bg-white/5">
          <GridShape />
          <div className="relative z-1 flex max-w-sm flex-col items-center px-6 text-center">
            <BrandMark className="mb-8 size-20 text-4xl" />
            <h2 className="mb-3 text-4xl font-bold text-white">Laboratorio Piedad</h2>
            <p className="text-gray-400 dark:text-white/60">
              Gestión integral de análisis para el laboratorio.
            </p>
          </div>
        </div>

        <div className="fixed z-50 hidden bottom-6 right-6 sm:block">
          <ThemeTogglerTwo />
        </div>
      </div>
    </div>
  );
}
