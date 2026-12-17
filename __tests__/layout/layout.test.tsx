import { fireEvent, render, screen, within } from "@testing-library/react";
import { expect, test } from "vitest";
import type { PropsWithChildren } from "react";

import { NextIntlClientProvider } from "next-intl";
import { ThemeProvider } from "next-themes";
import messages from "../../messages/en.json";

import { GoogleLogin } from "@/components/layout/google-login";
import { LanguageSelector } from "@/components/layout/language-selector";
import { Search } from "@/components/layout/search/search";
import { ThemeSelector } from "@/components/layout/theme-selector";
import { SessionProvider } from "next-auth/react";
import { SidebarProvider } from "@/components/ui/sidebar";

const ProjectProviders = ({ children }: PropsWithChildren) => (
  <ThemeProvider
    attribute="class"
    defaultTheme="light"
    enableSystem
    disableTransitionOnChange
  >
    <NextIntlClientProvider messages={messages} locale="en">
      <SessionProvider session={null}>
        <SidebarProvider defaultOpen={false}>{children}</SidebarProvider>
      </SessionProvider>
    </NextIntlClientProvider>
  </ThemeProvider>
);

test("Should render GoogleLogin", () => {
  render(<GoogleLogin />, {
    wrapper: ProjectProviders,
  });

  expect(screen.getByLabelText("google-login-button")).toBeDefined();
});

test("Should render LanguageSelector", async () => {
  render(<LanguageSelector locale="en" />, {
    wrapper: ProjectProviders,
  });

  expect(screen.getByLabelText("language-selector")).toBeDefined();
});

test("Search offers only supported categories and links to advanced search", () => {
  render(<Search posterURL="test" />, {
    wrapper: ProjectProviders,
  });

  fireEvent.click(screen.getByRole("button", { name: messages.Search.search }));
  const modal = within(screen.getByRole("dialog"));
  const { navigation } = messages.HomePage;
  for (const name of [
    navigation.tvseries,
    navigation.anime,
    navigation.games,
  ]) {
    expect(modal.getByRole("button", { name }).hasAttribute("disabled")).toBe(
      true,
    );
  }
  fireEvent.click(modal.getByRole("button", { name: messages.Filters.actor }));
  expect(
    modal.getByRole("textbox", { name: messages.Search.searchByActors }),
  ).toBeDefined();
  expect(
    modal
      .getByRole("link", { name: messages.Search.super })
      .getAttribute("href"),
  ).toBe("/super-search");
  fireEvent.click(modal.getByRole("button", { name: messages.Search.close }));
  expect(screen.queryByRole("dialog")).toBeNull();
});

test("Should render ThemeSelector", async () => {
  render(<ThemeSelector />, { wrapper: ProjectProviders });

  expect(screen.getByLabelText("select-theme")).toBeDefined();
});
