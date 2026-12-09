import fc from "fast-check";
import { describe, expect, test } from "@jest/globals";
import { useBoundStore } from "~/hooks/useBoundStore";

describe("Advanced Testing Suite: Lingot Store (createLingotStore)", () => {
  beforeEach(() => {
    useBoundStore.setState({ lingots: 0 });
  });

  // =========================================================================
  // 1. ISP + BVA + PAIRWISE COMBINATORIAL TESTING
  // Partitions:
  //   - initialLingots: [0 (empty wallet), 10 (typical), 100 (high)]
  //   - delta (by):     [-15 (overdraft), -10 (exact spend), 0 (zero), 1 (min gain), NaN (corrupt)]
  // =========================================================================
  describe("1. ISP, Boundary Value Analysis & Pairwise Testing", () => {
    interface LingotPairwiseCase {
      label: string;
      initial: number;
      delta: number;
      expected: number;
    }

    const pairwiseCases: LingotPairwiseCase[] = [
      { label: "Zero delta at empty wallet (0)", initial: 0, delta: 0, expected: 0 },
      { label: "Min positive gain (+1)", initial: 0, delta: 1, expected: 1 },
      { label: "Exact spend down to 0 boundary", initial: 10, delta: -10, expected: 0 },
      { label: "Overdraft boundary (-1 below 0)", initial: 10, delta: -11, expected: 0 },
      { label: "Negative spend from empty wallet", initial: 0, delta: -5, expected: 0 },
      { label: "NaN input protection", initial: 25, delta: Number.NaN, expected: 25 },
    ];

    test.each<LingotPairwiseCase>(pairwiseCases)(
      "Pairwise/BVA [$label]: init=$initial, delta=$delta -> expected=$expected",
      ({ initial, delta, expected }) => {
        useBoundStore.setState({ lingots: initial });
        useBoundStore.getState().increaseLingots(delta);

        // Will fail on overdraft (-11, -5) and NaN, exposing missing balance guards
        expect(useBoundStore.getState().lingots).toBe(expected);
      }
    );
  });

  // =========================================================================
  // 2. METAMORPHIC TESTING
  // =========================================================================
  describe("2. Metamorphic Relations", () => {
    test("MR1 (Commutativity / Order Independence): Earning a then b equals earning b then a", () => {
      const a = 15;
      const b = 30;

      useBoundStore.setState({ lingots: 0 });
      useBoundStore.getState().increaseLingots(a);
      useBoundStore.getState().increaseLingots(b);
      const orderAB = useBoundStore.getState().lingots;

      useBoundStore.setState({ lingots: 0 });
      useBoundStore.getState().increaseLingots(b);
      useBoundStore.getState().increaseLingots(a);
      const orderBA = useBoundStore.getState().lingots;

      expect(orderAB).toBe(orderBA);
    });

    test("MR2 (Inverse Operation): Earning +X then spending -X restores initial balance", () => {
      useBoundStore.setState({ lingots: 20 });
      useBoundStore.getState().increaseLingots(15);
      useBoundStore.getState().increaseLingots(-15);

      expect(useBoundStore.getState().lingots).toBe(20);
    });
  });

  // =========================================================================
  // 3. PROPERTY-BASED TESTING (fast-check)
  // =========================================================================
  describe("3. Property-Based Testing (fast-check)", () => {
    test("Property: Sequence of non-negative rewards equals exact mathematical sum", () => {
      fc.assert(
        fc.property(
          fc.array(fc.integer({ min: 0, max: 500 }), { maxLength: 40 }),
          (rewards: number[]) => {
            useBoundStore.setState({ lingots: 0 });
            rewards.forEach((r) => useBoundStore.getState().increaseLingots(r));

            const sum = rewards.reduce((acc, v) => acc + v, 0);
            return useBoundStore.getState().lingots === sum;
          }
        )
      );
    });

    test("Adversarial Property: Random earn/spend sequences must never produce negative lingots", () => {
      fc.assert(
        fc.property(
          fc.array(fc.integer({ min: -100, max: 100 }), { maxLength: 25 }),
          (transactions: number[]) => {
            useBoundStore.setState({ lingots: 10 });
            transactions.forEach((tx) => useBoundStore.getState().increaseLingots(tx));

            // Exposes negative currency underflow bug!
            return useBoundStore.getState().lingots >= 0;
          }
        )
      );
    });
  });

  // =========================================================================
  // 4. STRUCTURAL COVERAGE (Decision/Condition check on balance threshold)
  // =========================================================================
  describe("4. Structural Coverage (Sufficient Balance Decision)", () => {
    const purchaseCases = [
      { balance: 10, cost: 10, canAfford: true },  // Exact boundary
      { balance: 9,  cost: 10, canAfford: false }, // 1 below boundary
      { balance: 11, cost: 10, canAfford: true },  // 1 above boundary
    ];

    test.each(purchaseCases)(
      "Can afford check: balance=$balance, cost=$cost -> $canAfford",
      ({ balance, cost, canAfford }) => {
        useBoundStore.setState({ lingots: balance });
        expect(useBoundStore.getState().lingots >= cost).toBe(canAfford);
      }
    );
  });
});
