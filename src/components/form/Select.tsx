import { useEffect, useState, useRef } from "react";

interface Option {
  value: string;
  label: string;
}

interface SelectProps {
  options: Option[];
  placeholder?: string;
  onChange: (value: string) => void;
  className?: string;
  defaultValue?: string;
}

const Select: React.FC<SelectProps> = ({
  options,
  placeholder = "Select an option",
  onChange,
  className = "",
  defaultValue = "",
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [selectedValue, setSelectedValue] = useState<string>(defaultValue);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setSelectedValue(defaultValue);
  }, [defaultValue]);

  // Cerrar el menú si se hace click fuera del componente
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleSelect = (value: string) => {
    setSelectedValue(value);
    onChange(value);
    setIsOpen(false);
  };

  const selectedOption = options.find((opt) => opt.value === selectedValue);

  return (
    <div ref={containerRef} className={`relative w-full text-control ${className}`}>
      {/* Botón Principal del Select */}
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className={`flex h-control w-full items-center justify-between rounded-lg border px-3 py-1.5 transition-all duration-200 outline-hidden ring-offset-2 focus:ring-2
          ${
            isOpen
              ? "border-brand-500 ring-2 ring-brand-500/20 dark:border-brand-400 dark:ring-brand-400/20"
              : "border-gray-300 dark:border-gray-700 hover:border-gray-400 dark:hover:border-gray-600"
          }
          ${
            selectedOption
              ? "bg-surface text-gray-900 dark:bg-gray-900 dark:text-gray-100"
              : "bg-surface text-gray-400 dark:bg-gray-900 dark:text-gray-500"
          }
        `}
      >
        <span className="truncate">
          {selectedOption ? selectedOption.label : placeholder}
        </span>
        
        {/* Flecha estilizada (SVG animado) */}
        <svg
          className={`h-4 w-4 text-gray-400 transition-transform duration-200 dark:text-gray-500 ${
            isOpen ? "rotate-180 text-brand-500 dark:text-brand-400" : ""
          }`}
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth="2"
        >
          <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
        </svg>
      </button>

      {/* Menú Desplegable */}
      {isOpen && (
        <ul className="absolute z-50 mt-2 max-h-60 w-full overflow-auto rounded-xl border border-gray-200 bg-surface p-1.5 shadow-xl transition-all dark:border-gray-800 dark:bg-gray-950 dark:shadow-black/40">
          {/* Opción por defecto / Reset (Opcional, si deseas permitir deseleccionar) */}
          {placeholder && (
            <li>
              <button
                type="button"
                onClick={() => handleSelect("")}
                className="w-full rounded-lg px-3 py-1.5 text-left text-gray-400 transition-colors hover:bg-gray-50 dark:text-gray-500 dark:hover:bg-gray-900"
              >
                {placeholder}
              </button>
            </li>
          )}
          
          {/* Opciones mapeadas */}
          {options.map((option) => {
            const isSelected = option.value === selectedValue;
            return (
              <li key={option.value}>
                <button
                  type="button"
                  onClick={() => handleSelect(option.value)}
                  className={`flex w-full items-center justify-between rounded-lg px-3 py-1.5 text-left transition-all duration-150
                    ${
                      isSelected
                        ? "bg-brand-50 text-brand-600 font-medium dark:bg-brand-500/10 dark:text-brand-400"
                        : "text-gray-700 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-900"
                    }
                  `}
                >
                  <span className="truncate">{option.label}</span>
                  
                  {/* Checkmark para la opción activa */}
                  {isSelected && (
                    <svg
                      className="h-4 w-4 text-brand-600 dark:text-brand-400"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                      strokeWidth="2.5"
                    >
                      <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                    </svg>
                  )}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
};

export default Select;