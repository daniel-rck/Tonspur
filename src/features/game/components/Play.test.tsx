import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import type { Mode, PackEntry } from "../types.ts";
import type { YT } from "../useYouTube.ts";
import { Play } from "./Play.tsx";

type Done = (gained: number, elapsed: number, correct: boolean) => void;

const noop = () => {};
const idle: YT = {
  ready: true,
  failed: false,
  playingSeq: -1,
  errorSeq: -1,
  load: () => 1,
  play: noop,
  pause: noop,
  stop: noop,
  mute: noop,
  unmute: noop,
};
const playing: YT = { ...idle, playingSeq: 1 };

const film = (title: string): PackEntry => ({
  id: title,
  title,
  answers: [title],
  year: 1997,
  composer: "",
  theme: "",
  themeType: "score",
  searchHint: "",
  tags: [],
  youtubeId: "dQw4w9WgXcQ",
  startSeconds: 0,
});

function renderRound(movie: PackEntry, mode: Mode, onDone: Done = noop) {
  const view = (yt: YT) => (
    <Play
      movie={movie}
      pack={[movie, film("Alien"), film("Joker")]}
      mode={mode}
      yt={yt}
      muted={false}
      setMuted={noop}
      round={1}
      total={5}
      score={0}
      streak={0}
      timeAttack={false}
      remainingMs={0}
      hits={0}
      onDone={onDone}
      onUnplayable={noop}
      onQuit={noop}
    />
  );
  const { rerender, container } = render(view(idle));
  rerender(view(playing));
  return container;
}

beforeEach(() => void vi.useFakeTimers());
afterEach(() => void vi.useRealTimers());

it("reports the time of the answer, not of the following screen", () => {
  const onDone = vi.fn<Done>();
  renderRound(film("Matrix"), "choice", onDone);
  act(() => void vi.advanceTimersByTime(3000));
  fireEvent.click(screen.getByRole("button", { name: /Matrix/ }));
  act(() => void vi.advanceTimersByTime(2000));

  expect(onDone).toHaveBeenCalledOnce();
  const elapsed = onDone.mock.calls[0]?.[1];
  expect(elapsed).toBeGreaterThanOrEqual(3000);
  expect(elapsed).toBeLessThan(3100);
});

it("does not give away umlauts in the letter mask", () => {
  const container = renderRound(film("Zurück in die Zukunft"), "free");
  expect(container.querySelector(".mask")).toHaveTextContent("Z••••• i• d•• Z••••••");
});
