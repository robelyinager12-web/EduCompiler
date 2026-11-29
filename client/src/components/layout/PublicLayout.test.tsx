import { fireEvent, render, screen, within } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it, vi } from "vitest";
import PublicLayout from "./PublicLayout";

vi.mock("../../hooks/useAuth", () => ({
  useAuth: () => ({ user: null, status: "anonymous" }),
}));

vi.mock("../common/ThemeToggle", () => ({
  default: () => <button type="button">Theme</button>,
}));

function renderPublicLayout() {
  return render(
    <MemoryRouter>
      <PublicLayout />
    </MemoryRouter>,
  );
}

describe("PublicLayout mobile navigation", () => {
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
