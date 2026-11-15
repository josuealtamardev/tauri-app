import BrandMark from "./BrandMark";

interface BrandLogoProps {
  /** Muestra el nombre junto a la marca; sin él queda solo el ícono (menú contraído). */
  showName?: boolean;
  className?: string;
}

/** Marca + nombre de Laboratorio Piedad, para el menú lateral y la cabecera. */
export default function BrandLogo({ showName = true, className = "" }: BrandLogoProps) {
  return (
    <span className={`inline-flex items-center gap-3 ${className}`}>
      <BrandMark className="size-10 shrink-0 text-lg" />
      {showName && (
        <span className="whitespace-nowrap text-lg font-semibold tracking-tight text-gray-800 dark:text-white/90">
          Laboratorio Piedad
        </span>
      )}
    </span>
  );
}
