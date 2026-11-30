import { fireEvent, render, screen, within } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it, vi } from "vitest";
import { AuthContext, type AuthContextValue } from "../../context/auth-context";
import PublicLayout from "./PublicLayout";

vi.mock("../common/ThemeToggle", () => ({
  default: () => <button type="button">Theme</button>,
}));

function renderPublicLayout(status: AuthContextValue["status"] = "anonymous") {
  const authValue: AuthContextValue = {
    user:
      status === "authenticated"
        ? { id: "u1", name: "Admin", email: "admin@example.com", role: "ADMIN" }
        : null,
    status,
    login: vi.fn(),
    register: vi.fn(),
    logout: vi.fn(),
  };
  return render(
    <MemoryRouter>
      <AuthContext.Provider value={authValue}>
        <PublicLayout />
      </AuthContext.Provider>
    </MemoryRouter>,
  );
}

describe("PublicLayout mobile navigation", () => {
  it("shows login and registration actions instead of Open app when authenticated", () => {
    renderPublicLayout("authenticated");

    expect(screen.getByRole("link", { name: "Log in" })).toHaveAttribute("href", "/login");
    expect(screen.getByRole("link", { name: "Register" })).toHaveAttribute(
      "href",
      "/register",
    );
    expect(screen.queryByRole("link", { name: "Open app" })).not.toBeInTheDocument();
  });

  it("opens the menu, exposes all public links, and closes after navigation", () => {
    renderPublicLayout();

    const toggle = screen.getByRole("button", { name: "Open navigation menu" });
    const mobileNav = document.getElementById("mobile-navigation");
    expect(mobileNav).not.toBeNull();

    expect(toggle).toHaveAttribute("aria-expanded", "false");
    expect(mobileNav).toHaveAttribute("aria-hidden", "true");

    fireEvent.click(toggle);

    expect(toggle).toHaveAttribute("aria-expanded", "true");
    for (const label of [
      "Home",
      "Features",
      "About",
      "Resources",
      "Contact",
      "Log in",
      "Register",
    ]) {
      expect(within(mobileNav!).getByRole("link", { name: label })).toBeInTheDocument();
    }

    fireEvent.click(within(mobileNav!).getByRole("link", { name: "About" }));
    expect(toggle).toHaveAttribute("aria-expanded", "false");
  });

  it("closes on Escape and returns focus to the menu button", () => {
    renderPublicLayout();

    const toggle = screen.getByRole("button", { name: "Open navigation menu" });
    fireEvent.click(toggle);
    fireEvent.keyDown(document, { key: "Escape" });

    expect(toggle).toHaveAttribute("aria-expanded", "false");
    expect(toggle).toHaveFocus();
  });
});
