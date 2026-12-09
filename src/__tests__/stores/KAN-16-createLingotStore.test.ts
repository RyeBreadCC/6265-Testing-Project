import { describe, expect, test } from "@jest/globals";
import { useBoundStore } from "~/hooks/useBoundStore";

describe("KAN-16: Lingot Shop Currency Bounds (ISP)", () => {
  beforeEach(() => {
    // Initialize the Zustand store with exactly 5 Lingots before each test
    useBoundStore.setState({ lingots: 5 });
  });

  test("Valid Boundary (balance >= cost): purchasing a 5-Lingot item reduces balance to 0", () => {
    useBoundStore.getState().increaseLingots(-5);

    expect(useBoundStore.getState().lingots).toBe(0);
  });

  test("Invalid Partition (balance < cost): purchasing a 10-Lingot item is blocked and balance remains 5", () => {
    useBoundStore.getState().increaseLingots(-10);

    expect(useBoundStore.getState().lingots).toBe(5);
  });
});