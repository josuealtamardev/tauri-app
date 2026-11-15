import { describe, it, expect } from "vitest";
import { fireEvent, screen } from "@testing-library/react";

import AppSidebar from "./AppSidebar";
import { SidebarProvider, useSidebar } from "../context/SidebarContext";
import { gerenteUser, loggedInState, renderWithProviders, sinPermisosUser } from "../test/utils";
import type { User } from "../types/auth/User";

// Permite expandir el menú desde la prueba, como lo hace el botón del header.
const Expandir = () => {
  const { toggleSidebar } = useSidebar();
  return <button onClick={toggleSidebar}>expandir</button>;
};

const renderSidebar = (route = "/", user?: User) =>
  renderWithProviders(
    <SidebarProvider>
      <AppSidebar />
      <Expandir />
    </SidebarProvider>,
    { route, preloadedState: loggedInState(user ? { user } : {}) }
  );

const aside = () => screen.getByRole("complementary");

describe("AppSidebar", () => {
  it("empieza contraído: solo íconos y sin textos", () => {
    renderSidebar();

    expect(aside()).toHaveClass("w-[90px]");
    expect(screen.queryByText("Laboratorio Piedad")).not.toBeInTheDocument();
    expect(screen.queryByText("Inicio")).not.toBeInTheDocument();
    // Los enlaces siguen siendo accesibles por su nombre aunque no se vea el texto.
    expect(screen.getByRole("link", { name: "Inicio" })).toBeInTheDocument();
  });

  it("al pasar el mouse se expande y muestra el nombre del laboratorio", () => {
    renderSidebar();

    fireEvent.mouseEnter(aside());
    expect(aside()).toHaveClass("w-[290px]");
    expect(screen.getByText("Laboratorio Piedad")).toBeInTheDocument();
    expect(screen.getByText("Inicio")).toBeInTheDocument();

    fireEvent.mouseLeave(aside());
    expect(aside()).toHaveClass("w-[90px]");
  });

  it("se expande y se contrae con el botón", () => {
    renderSidebar();

    fireEvent.click(screen.getByText("expandir"));
    expect(aside()).toHaveClass("w-[290px]");

    fireEvent.click(screen.getByText("expandir"));
    expect(aside()).toHaveClass("w-[90px]");
  });

  it("ya no menciona a Indheca", () => {
    renderSidebar();
    fireEvent.mouseEnter(aside());

    expect(aside()).not.toHaveTextContent(/indheca/i);
  });

  it("marca el item de la página actual", () => {
    renderSidebar("/");
    expect(screen.getByRole("link", { name: "Inicio" })).toHaveAttribute("aria-current", "page");
  });

  it("el logo lleva a la pantalla de inicio", () => {
    renderSidebar();
    expect(screen.getByRole("link", { name: /laboratorio piedad - inicio/i })).toHaveAttribute("href", "/");
  });
});

describe("AppSidebar: módulos visibles según los permisos", () => {
  const enlace = (nombre: string) => screen.queryByRole("link", { name: nombre });

  it("el administrador ve el grupo Seguridad con Usuarios, Perfiles y Permisos", () => {
    renderSidebar("/");
    fireEvent.mouseEnter(aside());

    expect(screen.getByText("Seguridad")).toBeInTheDocument();
    expect(enlace("Usuarios")).toHaveAttribute("href", "/usuarios");
    expect(enlace("Perfiles")).toHaveAttribute("href", "/perfiles");
    expect(enlace("Permisos")).toHaveAttribute("href", "/permisos");
  });

  it("un perfil con permiso solo sobre usuarios ve únicamente Usuarios", () => {
    renderSidebar("/", gerenteUser);
    fireEvent.mouseEnter(aside());

    expect(screen.getByText("Seguridad")).toBeInTheDocument();
    expect(enlace("Usuarios")).toBeInTheDocument();
    expect(enlace("Perfiles")).not.toBeInTheDocument();
    expect(enlace("Permisos")).not.toBeInTheDocument();
  });

  it("sin ningún permiso solo se ve Inicio: el grupo Seguridad desaparece", () => {
    renderSidebar("/", sinPermisosUser);
    fireEvent.mouseEnter(aside());

    expect(screen.getByText("Inicio")).toBeInTheDocument();
    expect(screen.queryByText("Seguridad")).not.toBeInTheDocument();
    expect(enlace("Usuarios")).not.toBeInTheDocument();
  });

  it("ver un módulo requiere el permiso de lectura, no basta con tener otras acciones", () => {
    const soloCrear: User = {
      ...gerenteUser,
      perfiles: [{ id: 9, nombre: "x", permisos: [{ permiso_id: 1, permiso_nombre: "usuarios", is_read: false, is_create: true, is_update: false, is_delete: false }] }],
    };
    renderSidebar("/", soloCrear);
    fireEvent.mouseEnter(aside());

    expect(screen.queryByText("Seguridad")).not.toBeInTheDocument();
  });

  it("en una subruta (p. ej. /usuarios/nuevo) el módulo sigue marcado como activo", () => {
    renderSidebar("/usuarios/nuevo");
    fireEvent.mouseEnter(aside());

    expect(enlace("Usuarios")).toHaveAttribute("aria-current", "page");
    expect(enlace("Perfiles")).not.toHaveAttribute("aria-current");
    expect(screen.getByRole("link", { name: "Inicio" })).not.toHaveAttribute("aria-current");
  });

  it("el grupo se abre solo cuando la ruta actual está dentro de él", () => {
    renderSidebar("/perfiles");
    fireEvent.mouseEnter(aside());

    expect(screen.getByRole("button", { name: /seguridad/i })).toHaveAttribute("aria-expanded", "true");
  });

  it("el grupo se abre y se cierra con su botón", () => {
    renderSidebar("/");
    fireEvent.mouseEnter(aside());
    const boton = screen.getByRole("button", { name: /seguridad/i });

    expect(boton).toHaveAttribute("aria-expanded", "false");
    fireEvent.click(boton);
    expect(boton).toHaveAttribute("aria-expanded", "true");
    fireEvent.click(boton);
    expect(boton).toHaveAttribute("aria-expanded", "false");
  });
});
