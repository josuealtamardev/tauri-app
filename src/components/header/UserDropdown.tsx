import { useState } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faChevronDown, faRightFromBracket } from "@fortawesome/free-solid-svg-icons";

import { Dropdown } from "../ui/dropdown/Dropdown";
import { useAuth } from "../../hooks/useAuth";
import { formatFullName } from "../../utils/formatters";

export default function UserDropdown() {
  const { user, startLogout } = useAuth();
  const [isOpen, setIsOpen] = useState(false);

  const fullName = formatFullName(user);

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setIsOpen((open) => !open)}
        aria-haspopup="menu"
        aria-expanded={isOpen}
        className="flex items-center gap-2 text-gray-700 dropdown-toggle dark:text-gray-400"
      >
        <span className="block max-w-[220px] truncate font-medium text-theme-sm" title={fullName}>
          {fullName}
        </span>
        <FontAwesomeIcon
          icon={faChevronDown}
          className={`size-3.5 text-gray-500 transition-transform duration-200 dark:text-gray-400 ${
            isOpen ? "rotate-180" : ""
          }`}
        />
      </button>

      <Dropdown
        isOpen={isOpen}
        onClose={() => setIsOpen(false)}
        className="absolute right-0 mt-[17px] flex w-[260px] flex-col rounded-2xl border border-gray-200 bg-white p-3 shadow-theme-lg dark:border-gray-800 dark:bg-gray-dark"
      >
        <div>
          <span className="block font-medium text-gray-700 text-theme-sm dark:text-gray-400">{fullName}</span>
          <span className="mt-0.5 block break-all text-theme-xs text-gray-500 dark:text-gray-400">
            {user?.email}
          </span>
        </div>

        <button
          type="button"
          onClick={startLogout}
          className="flex items-center w-full gap-3 px-3 py-2 mt-3 font-medium text-gray-700 rounded-lg group text-theme-sm hover:bg-gray-100 hover:text-gray-700 dark:text-gray-400 dark:hover:bg-white/5 dark:hover:text-gray-300"
        >
          <FontAwesomeIcon
            icon={faRightFromBracket}
            className="size-5 text-gray-500 group-hover:text-gray-700 dark:group-hover:text-gray-300"
          />
          Cerrar Sesión
        </button>
      </Dropdown>
    </div>
  );
}
