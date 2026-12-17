import { act, fireEvent, render, screen, within } from "@testing-library/react";
import { NextIntlClientProvider } from "next-intl";
import { expect, test, vi } from "vitest";
import { Search } from "@/components/layout/search/search";
import { searchActors, searchTitles } from "@/app/(app)/services/global-api";
import messages from "../../messages/en.json";

vi.mock("@/app/(app)/services/global-api", () => ({
  searchTitles: vi.fn(),
  searchActors: vi.fn(),
  searchDirectors: vi.fn(),
  searchCharacters: vi.fn(),
}));

test("switching categories reuses the query and ignores a late movie response", async () => {
  vi.mocked(searchTitles).mockImplementationOnce(async () => {
    await new Promise((resolve) => setTimeout(resolve, 1000));
    return { status: 200, data: { results: [] } };
  });
  vi.mocked(searchActors).mockResolvedValueOnce({
    status: 200,
    data: {
      results: [{ type: "actors", key: "will-smith", name: "Will Smith" }],
    },
  });

  vi.useFakeTimers();
  const view = render(
    <NextIntlClientProvider locale="en" messages={messages}>
      <Search posterURL="/static" />
    </NextIntlClientProvider>,
  );
  try {
    fireEvent.click(
      screen.getByRole("button", { name: messages.Search.search }),
    );
    const modal = within(screen.getByRole("dialog"));
    fireEvent.change(modal.getByRole("textbox"), { target: { value: "Will" } });
    await act(() => vi.advanceTimersByTimeAsync(500));
    expect(searchTitles).toHaveBeenCalledWith("Will", "movies");

    fireEvent.click(
      modal.getByRole("button", { name: messages.Filters.actor }),
    );
    await act(() => vi.advanceTimersByTimeAsync(500));
    expect(searchActors).toHaveBeenCalledWith("Will");
    await act(() => vi.advanceTimersByTimeAsync(500));
    expect(
      modal.getByRole("link", { name: "Will Smith" }).getAttribute("href"),
    ).toBe("/super-search?page=1&actor=will-smith");
  } finally {
    view.unmount();
    vi.useRealTimers();
  }
});
