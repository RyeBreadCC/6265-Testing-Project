import { describe, expect, test } from "@jest/globals";
import { useBoundStore } from "~/hooks/useBoundStore";

describe("KAN-14: Streak counts only once per day", () => {
  beforeEach(() => {
    jest.useFakeTimers();
    jest.setSystemTime(new Date("2026-11-10T12:00:00"));
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  test("does not increase streak twice on the same day", () => {
    const { addToday } = useBoundStore.getState();

    expect(useBoundStore.getState().streak).toBe(0);

    // First lesson completed today.
    addToday();
    expect(useBoundStore.getState().streak).toBe(1);

    // Second lesson completed on the same day.
    addToday();
    expect(useBoundStore.getState().streak).toBe(1);
    expect(useBoundStore.getState().activeDays.size).toBe(1);
  });

  test("increases streak when a lesson is completed the next day", () => {
    const { addToday } = useBoundStore.getState();

    addToday(); // November 10
    jest.setSystemTime(new Date("2026-11-11T12:00:00"));
    addToday(); // November 11

    expect(useBoundStore.getState().streak).toBe(2);
    expect(useBoundStore.getState().activeDays.size).toBe(2);
  });
});
