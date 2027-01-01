import { act, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { useYouTube } from "./useYouTube.ts";

beforeEach(() => void vi.useFakeTimers());
afterEach(() => {
  vi.useRealTimers();
  delete window.YT;
  delete window.onYouTubeIframeAPIReady;
  document.getElementById("tonspur-yt-api")?.remove();
});

it("takes the failure back when the API arrives after the timeout", () => {
  const { result } = renderHook(() => useYouTube());
  act(() => void vi.advanceTimersByTime(20_000));
  expect(result.current.failed).toBe(true);

  let ready = () => {};
  window.YT = {
    Player: class {
      constructor(_id: string, opts: unknown) {
        ready = (opts as { events: { onReady: () => void } }).events.onReady;
      }
      loadVideoById() {}
      playVideo() {}
      pauseVideo() {}
      stopVideo() {}
      mute() {}
      unMute() {}
    },
  };
  act(() => window.onYouTubeIframeAPIReady?.());
  act(() => ready());

  expect(result.current.ready).toBe(true);
  expect(result.current.failed).toBe(false);
});
