import type { ReactNode } from "react";
import { describe, it, expect } from "vitest";
import { act, renderHook } from "@testing-library/react";

import { SidebarProvider, useSidebar } from "./SidebarContext";

const wrapper = ({ children }: { children: ReactNode }) => <SidebarProvider>{children}</SidebarProvider>;

describe("SidebarContext", () => {
  it("empieza contraído (cerrado)", () => {
    const { result } = renderHook(() => useSidebar(), { wrapper });

    expect(result.current.isExpanded).toBe(false);
    expect(result.current.isMobileOpen).toBe(false);
    expect(result.current.isHovered).toBe(false);
  });

  it("toggleSidebar lo expande y lo vuelve a contraer", () => {
    const { result } = renderHook(() => useSidebar(), { wrapper });

    act(() => result.current.toggleSidebar());
    expect(result.current.isExpanded).toBe(true);

    act(() => result.current.toggleSidebar());
    expect(result.current.isExpanded).toBe(false);
  });

  it("en móvil nunca queda expandido, aunque se pida", () => {
    window.innerWidth = 500;
    const { result } = renderHook(() => useSidebar(), { wrapper });

    act(() => result.current.toggleSidebar());
    expect(result.current.isExpanded).toBe(false);

    act(() => result.current.toggleMobileSidebar());
    expect(result.current.isMobileOpen).toBe(true);

    window.innerWidth = 1024;
  });

  it("falla si se usa fuera del proveedor", () => {
    expect(() => renderHook(() => useSidebar())).toThrow(/SidebarProvider/);
  });
});
