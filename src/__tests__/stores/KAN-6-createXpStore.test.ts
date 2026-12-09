import { describe, expect, test } from "@jest/globals";
import { useBoundStore } from "~/hooks/useBoundStore";

describe("XP Store - Daily Goal Boundary Value Analysis (0, 9, 10 XP)", () => {
  beforeEach(() => {
    // Instruction b: Initialize store with daily goal of 10 XP and starting balance of 0 XP
    useBoundStore.setState({
      xpByDate: {},
      goalXp: 10,
    });
  });

  test("Edge Case (0 XP): Dispatching increaseXp(0) leaves XP balance unchanged and goal incomplete", () => {
    const { increaseXp } = useBoundStore.getState();

    // Instruction e: Dispatch 0 XP
    increaseXp(0);

    const state = useBoundStore.getState();
    const isDailyGoalComplete = state.xpToday() >= state.goalXp;

    expect(state.xpToday()).toBe(0);
    expect(isDailyGoalComplete).toBe(false);
  });

  test("Lower Boundary (9 XP): Dispatching increaseXp(9) keeps daily goal state incomplete", () => {
    const { increaseXp } = useBoundStore.getState();

    // Instruction c: Dispatch 9 XP (1 below the 10 XP threshold)
    increaseXp(9);

    const state = useBoundStore.getState();
    const isDailyGoalComplete = state.xpToday() >= state.goalXp;

    expect(state.xpToday()).toBe(9);
    expect(isDailyGoalComplete).toBe(false);
  });

  test("Exact Threshold (10 XP): Dispatching increaseXp(1) after 9 XP transitions daily goal state to complete", () => {
    const { increaseXp } = useBoundStore.getState();

    // Start by reaching 9 XP
    increaseXp(9);
    expect(useBoundStore.getState().xpToday() >= useBoundStore.getState().goalXp).toBe(false);

    // Instruction d: Dispatch 1 XP to reach 10 XP total
    increaseXp(1);

    const state = useBoundStore.getState();
    const isDailyGoalComplete = state.xpToday() >= state.goalXp;

    expect(state.xpToday()).toBe(10);
    expect(isDailyGoalComplete).toBe(true);
  });
});
