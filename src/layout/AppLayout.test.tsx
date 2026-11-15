import { afterEach, describe, it, expect } from "vitest";
import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Route, Routes } from "react-router-dom";

import AppLayout from "./AppLayout";
import { ThemeProvider } from "../context/ThemeContext";
import { loggedInState, renderWithProviders } from "../test/utils";

const renderLayout = () =>
  renderWithProviders(
    <ThemeProvider>
      <Routes>
        <Route element={<AppLayout />}>
          <Route index element={<p>Contenido de la página</p>} />
        </Route>
      </Routes>
    </ThemeProvider>,
    { preloadedState: loggedInState() }
  );

describe("AppLayout", () => {
  it("muestra el contenido, el menú lateral contraído y el nombre completo en el header", () => {
    renderLayout();

    expect(screen.getByText("Contenido de la página")).toBeInTheDocument();
    expect(screen.getByRole("complementary")).toHaveClass("w-[90px]");
    expect(screen.getByRole("button", { name: /ana garcia lopez/i })).toBeInTheDocument();
  });

  it("el botón del header expande el menú y deja más margen al contenido", async () => {
    const user = userEvent.setup();
    renderLayout();
    const contenido = screen.getByText("Contenido de la página").closest(".flex-1.flex.flex-col") as HTMLElement;

    expect(contenido).toHaveClass("lg:ml-[90px]");

    await user.click(screen.getByRole("button", { name: "Toggle Sidebar" }));

    expect(screen.getByRole("complementary")).toHaveClass("w-[290px]");
    expect(contenido).toHaveClass("lg:ml-[290px]");
  });
});

describe("AppLayout en móvil (menú lateral y menú de la cabecera son excluyentes)", () => {
  const sidebar = () => screen.getByRole("complementary");
  const sidebarAbierto = () => sidebar().classList.contains("translate-x-0");
  const cabeceraAbierta = () => screen.getByTestId("header-actions").getAttribute("data-open") === "true";
  const botonSidebar = () => screen.getByRole("button", { name: "Toggle Sidebar" });
  const botonCabecera = () => screen.getByRole("button", { name: "Menú de la cabecera" });

  const renderMovil = () => {
    window.innerWidth = 500;
    return renderLayout();
  };

  afterEach(() => {
    window.innerWidth = 1024;
  });

  it("empieza con los dos cerrados", () => {
    renderMovil();
    expect(sidebarAbierto()).toBe(false);
    expect(cabeceraAbierta()).toBe(false);
  });

  it("al abrir el menú lateral NO se abre el menú de la cabecera", async () => {
    const user = userEvent.setup();
    renderMovil();

    await user.click(botonSidebar());

    expect(sidebarAbierto()).toBe(true);
    expect(cabeceraAbierta()).toBe(false);
  });

  it("al abrir el menú de la cabecera se cierra el menú lateral", async () => {
    const user = userEvent.setup();
    renderMovil();

    await user.click(botonSidebar());
    expect(sidebarAbierto()).toBe(true);

    await user.click(botonCabecera());
    expect(cabeceraAbierta()).toBe(true);
    expect(sidebarAbierto()).toBe(false);
  });

  it("al abrir el menú lateral se cierra el menú de la cabecera", async () => {
    const user = userEvent.setup();
    renderMovil();

    await user.click(botonCabecera());
    expect(cabeceraAbierta()).toBe(true);

    await user.click(botonSidebar());
    expect(sidebarAbierto()).toBe(true);
    expect(cabeceraAbierta()).toBe(false);
  });

  it("cada botón vuelve a cerrar su propio menú", async () => {
    const user = userEvent.setup();
    renderMovil();

    await user.click(botonSidebar());
    await user.click(botonSidebar());
    expect(sidebarAbierto()).toBe(false);

    await user.click(botonCabecera());
    await user.click(botonCabecera());
    expect(cabeceraAbierta()).toBe(false);
  });
});
