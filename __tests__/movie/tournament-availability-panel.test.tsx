import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { NextIntlClientProvider } from "next-intl";
import { SessionProvider } from "next-auth/react";
import { afterEach, expect, it, vi } from "vitest";
import type { ComponentProps } from "react";
import messages from "../../messages/en.json";
import { SettingsView } from "@/components/movie-tournament/settings-view";
import { initialSettings } from "@/components/movie-tournament/types";

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

it("keeps the availability controls across foyer tabs and handles pool states", () => {
  const media = window.matchMedia("(max-width: 767px)");
  vi.stubGlobal("matchMedia", () => ({ ...media, matches: true }));
  const start = vi.fn();
  const reset = vi.fn();
  const retryAvailability = vi.fn();
  const props: ComponentProps<typeof SettingsView> = {
    settings: initialSettings,
    setSettings: vi.fn(),
    genres: [],
    specifications: [],
    popular: [],
    universes: [],
    universesLoading: false,
    universesError: false,
    retryUniverses: vi.fn(),
    optionsLoading: false,
    optionsError: false,
    popularError: false,
    retryOptions: vi.fn(),
    retryPopular: vi.fn(),
    availability: { loading: false, total: 20, error: false },
    retryAvailability,
    randomize: vi.fn(),
    reset,
    start,
  };
  const renderSettings = () => (
    <NextIntlClientProvider locale="en" messages={messages}>
      <SessionProvider session={null}>
        <SettingsView {...props} />
      </SessionProvider>
    </NextIntlClientProvider>
  );
  const { rerender } = render(renderSettings());
  const panel = screen.getByTestId("tournament-availability-panel");
  fireEvent.mouseDown(screen.getByRole("tab", { name: "Filters" }), {
    button: 0,
  });
  expect(screen.getByRole("button", { name: "Include Genres" })).toBeDefined();
  expect(screen.getByTestId("tournament-availability-panel")).toBe(panel);
  fireEvent.click(screen.getByRole("button", { name: "Start tournament" }));
  fireEvent.click(screen.getByRole("button", { name: "Reset settings" }));
  expect(start).toHaveBeenCalledOnce();
  expect(reset).toHaveBeenCalledOnce();

  props.availability = { loading: false, total: 10, error: false };
  rerender(renderSettings());
  expect(
    screen
      .getByRole("button", { name: "Start tournament" })
      .hasAttribute("disabled"),
  ).toBe(true);
  props.availability = { loading: true, total: null, error: false };
  rerender(renderSettings());
  expect(screen.getByText("Checking availability…")).toBeDefined();
  expect(
    screen
      .getByRole("button", { name: "Start tournament" })
      .hasAttribute("disabled"),
  ).toBe(true);
  props.availability = { loading: false, total: null, error: true };
  rerender(renderSettings());
  fireEvent.click(screen.getByRole("button", { name: "Retry" }));
  expect(retryAvailability).toHaveBeenCalledOnce();
});
