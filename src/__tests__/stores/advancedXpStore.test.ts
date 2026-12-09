import fc from "fast-check";
import { describe, expect, test } from "@jest/globals";
import { useBoundStore } from "~/hooks/useBoundStore";

describe("Advanced Testing Suite: XP Store (useBoundStore)", () => {
  beforeEach(() => {
    useBoundStore.setState({
      xpByDate: {},
      goalXp: 10,
    });
  });

  // =========================================================================
  // 1. ISP + BVA + PAIRWISE COMBINATORIAL TESTING
  // Partitions:
  //   - startingXp: [0 (empty), 9 (boundary-1), 10 (boundary), 15 (above)]
  //   - deltaXp:    [-5 (invalid negative), 0 (zero), 1 (min positive), 100 (large), NaN (corrupt)]
  //   - goalXp:     [0 (zero boundary), 10 (standard), 50 (high)]
  // =========================================================================
  describe("1. ISP, Boundary Value Analysis & Pairwise Testing", () => {
    interface XpPairwiseCase {
      label: string;
      initialXp: number;
      goalXp: number;
      deltaXp: number;
      expectedXp: number;
      expectedGoalMet: boolean;
    }

    const pairwiseCases: XpPairwiseCase[] = [
      // Valid boundaries (from your team's baseline)
      { label: "Zero delta at 0 XP", initialXp: 0, goalXp: 10, deltaXp: 0, expectedXp: 0, expectedGoalMet: false },
      { label: "Boundary - 1 (9 XP)", initialXp: 0, goalXp: 10, deltaXp: 9, expectedXp: 9, expectedGoalMet: false },
      { label: "Exact Boundary (10 XP)", initialXp: 9, goalXp: 10, deltaXp: 1, expectedXp: 10, expectedGoalMet: true },
      { label: "Boundary + 1 (11 XP)", initialXp: 10, goalXp: 10, deltaXp: 1, expectedXp: 11, expectedGoalMet: true },

      // Adversarial / Bug-Hunting Boundaries (Negative, Zero Goal, NaN, Float)
      { label: "Negative XP delta (-5)", initialXp: 0, goalXp: 10, deltaXp: -5, expectedXp: 0, expectedGoalMet: false },
      { label: "Negative XP subtracting existing balance", initialXp: 10, goalXp: 10, deltaXp: -5, expectedXp: 10, expectedGoalMet: true },
      { label: "Zero daily goal boundary (goalXp = 0)", initialXp: 0, goalXp: 0, deltaXp: 0, expectedXp: 0, expectedGoalMet: true },
      { label: "NaN XP input protection", initialXp: 5, goalXp: 10, deltaXp: Number.NaN, expectedXp: 5, expectedGoalMet: false },
      { label: "Floating point XP (0.1 + 0.2)", initialXp: 0.1, goalXp: 10, deltaXp: 0.2, expectedXp: 0.3, expectedGoalMet: false },
    ];

    test.each<XpPairwiseCase>(pairwiseCases)(
      "Pairwise/BVA [$label]: init=$initialXp, goal=$goalXp, delta=$deltaXp",
      ({ initialXp, goalXp, deltaXp, expectedXp, expectedGoalMet }) => {
        const { increaseXp } = useBoundStore.getState();
        useBoundStore.setState({ goalXp });

        if (initialXp !== 0) {
          increaseXp(initialXp);
        }
        increaseXp(deltaXp);

        const state = useBoundStore.getState();
        const actualXp = state.xpToday();
        const isGoalMet = actualXp >= state.goalXp;

        // Note: If increaseXp lacks validation for negative/NaN inputs, these assertions WILL FAIL and uncover real bugs!
        expect(actualXp).toBeCloseTo(expectedXp, 5);
        expect(isGoalMet).toBe(expectedGoalMet);
      }
    );
  });

  // =========================================================================
  // 2. METAMORPHIC TESTING (Relational Properties Without Fixed Oracles)
  // =========================================================================
  describe("2. Metamorphic Relations", () => {
    test("MR1 (Additivity / Decomposition): increaseXp(a + b) === increaseXp(a) followed by increaseXp(b)", () => {
      const a = 7;
      const b = 8;

      // Execution 1: Single combined dispatch
      useBoundStore.setState({ xpByDate: {}, goalXp: 10 });
      useBoundStore.getState().increaseXp(a + b);
      const xpSingleDispatch = useBoundStore.getState().xpToday();

      // Execution 2: Split sequential dispatches
      useBoundStore.setState({ xpByDate: {}, goalXp: 10 });
      useBoundStore.getState().increaseXp(a);
      useBoundStore.getState().increaseXp(b);
      const xpSplitDispatch = useBoundStore.getState().xpToday();

      expect(xpSingleDispatch).toBe(xpSplitDispatch);
    });

    test("MR2 (Monotonicity): Earning more XP never decreases xpToday() or reverts goal completion", () => {
      useBoundStore.setState({ xpByDate: {}, goalXp: 10 });
      useBoundStore.getState().increaseXp(10);
      const xpBefore = useBoundStore.getState().xpToday();
      const goalBefore = xpBefore >= useBoundStore.getState().goalXp;

      useBoundStore.getState().increaseXp(5);
      const xpAfter = useBoundStore.getState().xpToday();
      const goalAfter = xpAfter >= useBoundStore.getState().goalXp;

      expect(xpAfter).toBeGreaterThanOrEqual(xpBefore);
      expect(goalBefore).toBe(true);
      expect(goalAfter).toBe(true);
    });
  });

  // =========================================================================
  // 3. PROPERTY-BASED TESTING (fast-check Automated Fuzzing)
  // =========================================================================
  describe("3. Property-Based Testing (fast-check)", () => {
    test("Property: Any sequence of non-negative XP gains equals the mathematical sum and never goes negative", () => {
      fc.assert(
        fc.property(
          fc.array(fc.integer({ min: 0, max: 1000 }), { maxLength: 50 }),
          (xpGains: number[]) => {
            useBoundStore.setState({ xpByDate: {}, goalXp: 10 });
            const { increaseXp } = useBoundStore.getState();

            xpGains.forEach((xp) => increaseXp(xp));

            const totalExpected = xpGains.reduce((sum, val) => sum + val, 0);
            const actualXp = useBoundStore.getState().xpToday();

            return actualXp === totalExpected && actualXp >= 0;
          }
        )
      );
    });

    test("Adversarial Property: Arbitrary integers (including negatives) should never result in negative xpToday()", () => {
      fc.assert(
        fc.property(
          fc.array(fc.integer({ min: -500, max: 500 }), { maxLength: 20 }),
          (xpDeltas: number[]) => {
            useBoundStore.setState({ xpByDate: {}, goalXp: 10 });
            const { increaseXp } = useBoundStore.getState();

            xpDeltas.forEach((xp) => increaseXp(xp));

            // If increaseXp blindly does `current + by`, fast-check will immediately shrink to a failing negative case!
            return useBoundStore.getState().xpToday() >= 0;
          }
        )
      );
    });
  });

  // =========================================================================
  // 4. STRUCTURAL TESTING (Targeted MC/DC for Goal Completion Decision)
  // Decision: isComplete = (xpToday >= goalXp) && (goalXp > 0)
  // =========================================================================
  describe("4. Structural MC/DC Coverage", () => {
    interface McdcGoalCase {
      xp: number;
      goalXp: number;
      expected: boolean;
    }

    const mcdcCases: McdcGoalCase[] = [
      { xp: 10, goalXp: 10, expected: true },  // C1=T, C2=T -> True
      { xp: 9,  goalXp: 10, expected: false }, // C1=F, C2=T -> False (C1 independently flips outcome)
      { xp: 10, goalXp: 0,  expected: false }, // C1=T, C2=F -> False (C2 independently flips outcome)
    ];

    test.each<McdcGoalCase>(mcdcCases)(
      "MC/DC: xp=$xp, goalXp=$goalXp -> $expected",
      ({ xp, goalXp, expected }) => {
        useBoundStore.setState({ xpByDate: {}, goalXp });
        useBoundStore.getState().increaseXp(xp);

        const state = useBoundStore.getState();
        const isStrictlyComplete = state.xpToday() >= state.goalXp && state.goalXp > 0;
        expect(isStrictlyComplete).toBe(expected);
      }
    );
  });
});
