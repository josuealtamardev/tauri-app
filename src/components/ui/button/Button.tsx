import type { ReactNode } from "react";

interface ButtonProps {
  type: "button" | "submit";
  children: ReactNode; // Button text or content
  size?: "sm" | "md"; // Button size
  variant?: "primary" | "outline" | "danger"; // Button variant
  startIcon?: ReactNode; // Icon before the text
  endIcon?: ReactNode; // Icon after the text
  onClick?: () => void; // Click handler
  disabled?: boolean; // Disabled state
  className?: string; // Extra classes
}

const Button: React.FC<ButtonProps> = ({
  type = "submit",
  children,
  size = "md",
  variant = "primary",
  startIcon,
  endIcon,
  onClick,
  className = "",
  disabled = false,
}) => {
  // Size Classes (md = altura de los inputs; sm = más compacto)
  const sizeClasses = {
    sm: "h-8 px-3 text-control",
    md: "h-control px-4 text-control",
  };

  // Variant Classes
  const variantClasses = {
    primary:
      "bg-primary text-primary-foreground shadow-theme-xs hover:bg-primary-hover disabled:bg-brand-300",
    outline:
      "bg-surface text-gray-700 ring-1 ring-inset ring-gray-300 hover:bg-gray-50 dark:bg-gray-800 dark:text-gray-400 dark:ring-gray-700 dark:hover:bg-white/[0.03] dark:hover:text-gray-300",
    danger: "bg-error-600 text-white shadow-theme-xs hover:bg-error-700 disabled:bg-error-300",
  };

  return (
    <button
      type={type}
      className={`inline-flex items-center justify-center gap-2 rounded-lg font-medium transition-colors focus-visible:outline-hidden focus-visible:ring-3 focus-visible:ring-brand-500/30 ${className} ${
        sizeClasses[size]
      } ${variantClasses[variant]} ${
        disabled ? "cursor-not-allowed opacity-50" : ""
      }`}
      onClick={onClick}
      disabled={disabled}
    >
      {startIcon && <span className="flex items-center">{startIcon}</span>}
      {children}
      {endIcon && <span className="flex items-center">{endIcon}</span>}
    </button>
  );
};

export default Button;
