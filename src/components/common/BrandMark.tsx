import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faFlask } from "@fortawesome/free-solid-svg-icons";

interface BrandMarkProps {
  className?: string;
}

/** Marca de Laboratorio Piedad: un matraz sobre un cuadrado redondeado con el color de la marca. */
export default function BrandMark({ className = "" }: BrandMarkProps) {
  return (
    <span
      aria-hidden="true"
      className={`inline-flex items-center justify-center rounded-2xl bg-brand-500 text-white shadow-theme-md ${className}`}
    >
      <FontAwesomeIcon icon={faFlask} />
    </span>
  );
}
