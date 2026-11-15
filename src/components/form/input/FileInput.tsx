interface FileInputProps {
  id?: string;
  className?: string;
  disabled?: boolean;
  onChange?: (event: React.ChangeEvent<HTMLInputElement>) => void;
}

export default function FileInput({ id, className = "", disabled = false, onChange }: FileInputProps) {
  return (
    <input
      id={id}
      type="file"
      disabled={disabled}
      accept="image/*" // Restringe nativamente la ventana de selección a solo imágenes
      className={`focus:border-ring-brand-300 h-control w-full overflow-hidden rounded-lg border border-gray-300 bg-transparent text-control text-gray-500 shadow-theme-xs transition-colors file:mr-3 file:border-collapse file:cursor-pointer file:rounded-l-lg file:border-0 file:border-r file:border-solid file:border-gray-200 file:bg-gray-50 file:py-1.5 file:pl-3 file:pr-3 file:text-control file:text-gray-700 placeholder:text-gray-400 hover:file:bg-gray-100 focus:outline-hidden focus:file:ring-brand-300 disabled:opacity-50 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-400 dark:text-white/90 dark:file:border-gray-800 dark:file:bg-white/[0.03] dark:file:text-gray-400 dark:placeholder:text-gray-400 ${className}`}
      onChange={onChange}
    />
  );
}