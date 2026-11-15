import "@testing-library/jest-dom/vitest";
import { afterEach } from "vitest";
import { cleanup } from "@testing-library/react";

// Desmonta los componentes y limpia el almacenamiento entre pruebas.
afterEach(() => {
  cleanup();
  localStorage.clear();
});
