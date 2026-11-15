import { Link } from "react-router-dom";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import type { IconDefinition } from "@fortawesome/fontawesome-svg-core";
import { actionClass } from "./tableActions";
import type { ActionTone } from "./tableActions";

interface RowActionProps {
  icon: IconDefinition;
  /** Texto de la acción: se muestra desde `xl`; en pantallas menores queda como tooltip. */
  label: string;
  tone?: ActionTone;
  /** Si viene, la acción es un enlace; si no, un botón. */
  to?: string;
  onClick?: () => void;
}

/** Acción de una fila de tabla: icono + texto (el texto se oculta en pantallas pequeñas). */
export default function RowAction({ icon, label, tone = "info", to, onClick }: RowActionProps) {
  const content = (
    <>
      <FontAwesomeIcon icon={icon} className="size-3.5 shrink-0" />
      <span className="hidden xl:inline">{label}</span>
    </>
  );

  if (to) {
    return (
      <Link to={to} title={label} aria-label={label} className={actionClass(tone)}>
        {content}
      </Link>
    );
  }

  return (
    <button type="button" title={label} aria-label={label} onClick={onClick} className={actionClass(tone)}>
      {content}
    </button>
  );
}
