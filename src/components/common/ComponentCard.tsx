interface ComponentCardProps {
  title: string;
  children: React.ReactNode;
  className?: string; // Additional custom classes for styling
  desc?: string; // Description text
}

const ComponentCard: React.FC<ComponentCardProps> = ({
  title,
  children,
  className = "",
  desc = "",
}) => {
  return (
    <div
      className={`overflow-hidden rounded-2xl border border-border bg-surface shadow-theme-xs ${className}`}
    >
      {/* Card Header */}
      <div className="border-b border-border px-6 py-4">
        <h3 className="font-heading text-base font-semibold text-foreground">{title}</h3>
        {desc && <p className="mt-0.5 text-control text-muted-foreground">{desc}</p>}
      </div>

      {/* Card Body */}
      <div className="p-6">
        <div className="space-y-5">{children}</div>
      </div>
    </div>
  );
};

export default ComponentCard;
