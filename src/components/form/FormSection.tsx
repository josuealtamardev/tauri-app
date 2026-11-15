import type { ReactNode } from "react";

interface FormSectionProps {
  title: string;
  description?: string;
  /** Columnas en pantallas ≥ sm (por defecto 1). */
  columns?: 1 | 2 | 3;
  children: ReactNode;
}

const cols = {
  1: "",
  2: "sm:grid-cols-2",
  3: "sm:grid-cols-3",
} as const;

/** Agrupa campos relacionados con un título; las secciones consecutivas se separan con una línea. */
export default function FormSection({ title, description, columns = 1, children }: FormSectionProps) {
  return (
    <section className="space-y-4 border-b border-border pb-6 last:border-b-0 last:pb-0">
      <div>
        <h4 className="font-heading text-control font-semibold text-foreground">{title}</h4>
        {description && <p className="mt-0.5 text-theme-xs text-muted-foreground">{description}</p>}
      </div>
      <div className={`grid grid-cols-1 gap-4 ${cols[columns]}`}>{children}</div>
    </section>
  );
}
