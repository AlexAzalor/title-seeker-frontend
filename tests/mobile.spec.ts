import { test, expect } from "@playwright/test";

test.describe("Test Mobile view (385x851)", () => {
  test.use({ viewport: { width: 385, height: 851 } });

  test("Should open home page on mobile view", async ({ page }) => {
    await page.goto("/");
    await expect(
      page.getByRole("button", { name: "Toggle Sidebar" }),
    ).toBeVisible();
  });

  test.describe("Movie tournament on mobile", () => {
    test("keeps the counter and actions in view on all three tabs", async ({
      page,
    }) => {
      await page.setViewportSize({ width: 320, height: 568 });
      await page.goto("/movie-tournament");
      const tabs = page.getByRole("tab");
      const panel = page.getByTestId("tournament-availability-panel");
      await expect(tabs).toHaveCount(3);

      for (const tab of await tabs.all()) {
        await tab.click();
        await expect(tab).toHaveAttribute("aria-selected", "true");
        const controls = page.getByRole("tabpanel").locator("button");
        await expect(controls.last()).toBeInViewport({ ratio: 1 });
        await expect(
          panel.getByRole("button", {
            name: /start tournament|почати турнір/i,
          }),
        ).toBeInViewport({ ratio: 1 });
        await expect(
          panel.getByRole("button", {
            name: /reset settings|скинути налаштування/i,
          }),
        ).toBeInViewport({ ratio: 1 });
        expect(
          await page.evaluate(
            () => document.documentElement.scrollHeight <= window.innerHeight,
          ),
        ).toBe(true);
      }
    });

    for (const width of [320, 375, 414]) {
      test(`fits and navigates at ${width}px`, async ({ page }) => {
        await page.setViewportSize({ width, height: 800 });
        await page.addInitScript(() => localStorage.setItem("theme", "dark"));
        await page.goto("/");

        const tournamentLink = page.locator(
          'header a[href="/movie-tournament"]',
        );
        await expect(tournamentLink).toBeVisible();
        await tournamentLink.click();
        await expect(page).toHaveURL(/\/movie-tournament$/);

        const main = page.locator("main");
        await expect(main.getByRole("heading", { level: 1 })).toBeVisible();
        const size32 = main.getByRole("button", { name: /32/ });
        await size32.click();
        await expect(size32).toHaveAttribute("aria-pressed", "true");
        await expect(
          main.getByRole("button", { name: /start tournament|почати турнір/i }),
        ).toBeVisible();

        for (const selector of [
          "header[aria-label='project-header']",
          "main",
        ]) {
          const dimensions = await page
            .locator(selector)
            .evaluate((element) => {
              const rect = element.getBoundingClientRect();
              return {
                left: rect.left,
                right: rect.right,
                scrollWidth: element.scrollWidth,
                clientWidth: element.clientWidth,
              };
            });
          expect(dimensions.left).toBeGreaterThanOrEqual(0);
          expect(dimensions.right).toBeLessThanOrEqual(width);
          expect(dimensions.scrollWidth).toBeLessThanOrEqual(
            dimensions.clientWidth,
          );
        }
      });
    }
  });

  test("Should open Sidebar", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("button", { name: "Toggle Sidebar" }).click();
    await expect(page.getByRole("link", { name: "Фільми" })).toBeVisible();
    await expect(page.getByRole("link", { name: "Серіали" })).toBeVisible();
    await expect(page.getByRole("link", { name: "Аніме" })).toBeVisible();
    await expect(page.getByRole("link", { name: "Ігри" })).toBeVisible();

    await expect(page.getByRole("button", { name: "Google" })).toBeVisible();
    await expect(
      page.getByRole("button", { name: "select-theme" }),
    ).toBeVisible();
    // Language selector
    await expect(page.getByRole("combobox")).toBeVisible();
  });

  test("Should be Filters sidebar in the Super Search", async ({ page }) => {
    await page.goto("/super-search");
    await page.getByRole("button", { name: "Фільтри" }).click();
    await expect(page.getByRole("heading", { name: "Фільтри" })).toBeVisible();
  });

  test("Should be Enhance Search sidebar in the Super Search", async ({
    page,
  }) => {
    await page.goto("/super-search");
    await page.getByRole("button", { name: "Покращення пошуку" }).click();
    await expect(
      page.getByRole("heading", { name: "Покращення пошуку" }),
    ).toBeVisible();
  });

  test("Should open Movie page", async ({ page }) => {
    await page.goto("/");
    await expect(
      page.getByRole("button", { name: "Toggle Sidebar" }),
    ).toBeVisible();
    await page.getByRole("button", { name: "Toggle Sidebar" }).click();
    await page.getByRole("link", { name: "Фільми" }).click();
    await page.waitForURL("/movies");
    await page.getByRole("link", { name: "movie-link-0" }).click();
    await page.waitForURL("/movies/*");
    await expect(page.getByText("Жанри", { exact: true })).toBeVisible();
  });

  test("keeps movie share buttons at the bottom left on mobile", async ({
    page,
  }) => {
    await page.goto("/movies/the-shawshank-redemption");
    const panel = page
      .getByRole("button", { name: /copy link|копіювати посилання/i })
      .locator("..");

    for (const width of [385, 767]) {
      await page.setViewportSize({ width, height: 800 });
      await page.evaluate(() => window.scrollTo(0, 400));
      await expect
        .poll(() =>
          panel.evaluate((element) => {
            const rect = element.getBoundingClientRect();
            const style = getComputedStyle(element);
            return {
              position: style.position,
              direction: style.flexDirection,
              left: Math.round(rect.left),
              bottom: Math.round(window.innerHeight - rect.bottom),
            };
          }),
        )
        .toEqual({
          position: "fixed",
          direction: "column",
          left: 8,
          bottom: 8,
        });
    }

    await page.setViewportSize({ width: 768, height: 800 });
    await page.evaluate(() => window.scrollTo(0, 0));
    await expect
      .poll(() =>
        panel.evaluate((element) => ({
          position: getComputedStyle(element).position,
          direction: getComputedStyle(element).flexDirection,
        })),
      )
      .toEqual({ position: "static", direction: "row" });
  });
});
