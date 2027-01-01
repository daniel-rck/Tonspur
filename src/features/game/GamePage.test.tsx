import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, expect, it, vi } from "vitest";
import { getKV, setKV } from "../../lib/db/index.ts";
import { GamePage } from "./GamePage.tsx";
import { buildDefaultPack, HS_KEY, STORE_KEY } from "./lib/pack.ts";

vi.mock("../../lib/db/index.ts", () => ({
  getKV: vi.fn<(key: string) => Promise<unknown>>(),
  setKV: vi.fn<(key: string, value: unknown) => Promise<void>>(),
}));
vi.mock("./useYouTube.ts", () => {
  const noop = () => {};
  const yt = { ready: true, failed: false, mute: noop, unmute: noop, stop: noop };
  return { useYouTube: () => yt };
});

const pack = buildDefaultPack().slice(0, 2);

beforeEach(() => {
  vi.stubGlobal("confirm", () => true);
  vi.mocked(getKV).mockReset().mockResolvedValue(undefined);
  vi.mocked(setKV).mockReset().mockResolvedValue(undefined);
});

/** Opens the editor and deletes the first film. */
async function deleteFirstFilm() {
  fireEvent.click(await screen.findByRole("button", { name: /Filme verwalten/ }));
  const remove = screen.getAllByRole("button", { name: /löschen$/ })[0];
  if (!remove) throw new Error("no delete button");
  fireEvent.click(remove);
}

it("says that edits are not kept when the film pack could not be read", async () => {
  vi.mocked(getKV).mockRejectedValue(new Error("read failed"));
  render(<GamePage />);

  expect(await screen.findByRole("alert")).toHaveTextContent(/nicht gelesen/);
  await deleteFirstFilm();
  // The stored pack may be intact: the default pack must not replace it.
  expect(setKV).not.toHaveBeenCalled();
});

it("still stores edits when only the highscores could not be read", async () => {
  vi.mocked(getKV).mockImplementation(async (key) => {
    if (key === HS_KEY) throw new Error("read failed");
    return pack;
  });
  render(<GamePage />);
  await waitFor(() => expect(getKV).toHaveBeenCalledWith(HS_KEY));

  await deleteFirstFilm();
  await waitFor(() => expect(setKV).toHaveBeenCalledWith(STORE_KEY, pack.slice(1)));
  expect(screen.queryByRole("alert")).toBeNull();
});

it("says so when an edit could not be stored", async () => {
  vi.mocked(getKV).mockImplementation(async (key) => (key === STORE_KEY ? pack : undefined));
  vi.mocked(setKV).mockRejectedValue(new Error("quota"));
  render(<GamePage />);
  await waitFor(() => expect(getKV).toHaveBeenCalledWith(HS_KEY));

  await deleteFirstFilm();
  expect(await screen.findByRole("alert")).toHaveTextContent(/nicht gespeichert/);
});
