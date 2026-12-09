import fc from "fast-check";
import { describe, expect, test } from "@jest/globals";
import { useBoundStore } from "~/hooks/useBoundStore";
import { units } from "~/utils/units";

describe("Advanced Testing Suite: Lesson Store (createLessonStore)", () => {
  const maxUnitNumber = Math.max(...units.map((u) => u.unitNumber));
  const totalCourseLessons = units.reduce(
    (sum, u) => sum + u.tiles.length * 4,
    0
  );

  beforeEach(() => {
    useBoundStore.setState({ lessonsCompleted: 0 });
  });

  // =========================================================================
  // 1. ISP + BVA + PAIRWISE COMBINATORIAL TESTING
  // =========================================================================
  describe("1. ISP, Boundary Value Analysis & Pairwise Testing", () => {
    test("Default parameter boundary: increaseLessonsCompleted() with undefined increments by 1", () => {
      useBoundStore.getState().increaseLessonsCompleted();
      expect(useBoundStore.getState().lessonsCompleted).toBe(1);
    });

    test("Lower boundary (0): increaseLessonsCompleted(0) keeps count unchanged", () => {
      useBoundStore.getState().increaseLessonsCompleted(0);
      expect(useBoundStore.getState().lessonsCompleted).toBe(0);
    });

    test("Adversarial Lower Boundary (-1): Negative lesson increment should not go below 0", () => {
      useBoundStore.getState().increaseLessonsCompleted(-1);
      // Exposes Bug: lessonsCompleted becomes -1
      expect(useBoundStore.getState().lessonsCompleted).toBeGreaterThanOrEqual(0);
    });

    test("Adversarial Upper Boundary: Cannot exceed total lessons in the entire course", () => {
      useBoundStore.getState().increaseLessonsCompleted(totalCourseLessons + 50);
      // Exposes Bug: lessonsCompleted exceeds total available lessons in `units`
      expect(useBoundStore.getState().lessonsCompleted).toBeLessThanOrEqual(totalCourseLessons);
    });

    test("Adversarial NaN Input: increaseLessonsCompleted(NaN) should not corrupt state", () => {
      useBoundStore.setState({ lessonsCompleted: 4 });
      useBoundStore.getState().increaseLessonsCompleted(Number.NaN);
      // Exposes Bug: lessonsCompleted becomes NaN
      expect(useBoundStore.getState().lessonsCompleted).toBe(4);
    });

    // Pairwise combinations for jumpToUnit(unitNumber)
    const jumpCases = [
      { label: "Invalid negative unit (-1)", initial: 4, targetUnit: -1, expected: 4 },
      { label: "Unit 0 boundary", initial: 0, targetUnit: 0, expected: 0 },
      { label: "Unit 1 (start of course)", initial: 0, targetUnit: 1, expected: 0 },
      { label: "Unit 2 (first jump)", initial: 0, targetUnit: 2, expected: units[0].tiles.length * 4 },
      { label: "Non-existent upper unit (999)", initial: 0, targetUnit: 999, expected: 0 },
    ];

    test.each(jumpCases)(
      "jumpToUnit Pairwise/BVA [$label]: targetUnit=$targetUnit",
      ({ initial, targetUnit, expected }) => {
        useBoundStore.setState({ lessonsCompleted: initial });
        useBoundStore.getState().jumpToUnit(targetUnit);

        // Will fail on targetUnit = 999 because jumpToUnit doesn't validate if unitNumber exists!
        expect(useBoundStore.getState().lessonsCompleted).toBe(expected);
      }
    );
  });

  // =========================================================================
  // 2. METAMORPHIC TESTING
  // =========================================================================
  describe("2. Metamorphic Relations", () => {
    test("MR1 (Idempotence): Calling jumpToUnit(u) twice yields the exact same state as calling it once", () => {
      useBoundStore.getState().jumpToUnit(2);
      const afterFirstJump = useBoundStore.getState().lessonsCompleted;

      useBoundStore.getState().jumpToUnit(2);
      const afterSecondJump = useBoundStore.getState().lessonsCompleted;

      expect(afterSecondJump).toBe(afterFirstJump);
    });

    test("MR2 (Monotonicity / No Regression): Jumping to an earlier unit never erases completed progress", () => {
      useBoundStore.getState().jumpToUnit(maxUnitNumber);
      const highProgress = useBoundStore.getState().lessonsCompleted;

      useBoundStore.getState().jumpToUnit(1);
      const afterBackwardJump = useBoundStore.getState().lessonsCompleted;

      expect(afterBackwardJump).toBe(highProgress);
    });
  });

  // =========================================================================
  // 3. PROPERTY-BASED TESTING (fast-check)
  // =========================================================================
  describe("3. Property-Based Testing (fast-check)", () => {
    test("Property: Any sequence of valid unit jumps keeps lessonsCompleted monotonically non-decreasing", () => {
      fc.assert(
        fc.property(
          fc.array(fc.integer({ min: 1, max: maxUnitNumber }), { maxLength: 20 }),
          (unitSequence: number[]) => {
            useBoundStore.setState({ lessonsCompleted: 0 });
            let prev = 0;

            for (const unitNum of unitSequence) {
              useBoundStore.getState().jumpToUnit(unitNum);
              const current = useBoundStore.getState().lessonsCompleted;
              if (current < prev) return false;
              prev = current;
            }
            return true;
          }
        )
      );
    });
  });

  // =========================================================================
  // 4. STRUCTURAL COVERAGE (MC/DC on jumpToUnit condition: unit.unitNumber < unitNumber && lessonsCompleted < target)
  // =========================================================================
  describe("4. Structural MC/DC Coverage", () => {
    test("MC/DC Branch 1: unit.unitNumber < unitNumber is True AND target > lessonsCompleted (Updates state)", () => {
      useBoundStore.setState({ lessonsCompleted: 0 });
      useBoundStore.getState().jumpToUnit(2);
      expect(useBoundStore.getState().lessonsCompleted).toBeGreaterThan(0);
    });

    test("MC/DC Branch 2: unit.unitNumber < unitNumber is True BUT target <= lessonsCompleted (Preserves higher progress)", () => {
      useBoundStore.setState({ lessonsCompleted: 999 });
      useBoundStore.getState().jumpToUnit(2);
      expect(useBoundStore.getState().lessonsCompleted).toBe(999);
    });

    test("MC/DC Branch 3: unit.unitNumber < unitNumber is False for all units (targetUnit = 1, stays 0)", () => {
      useBoundStore.setState({ lessonsCompleted: 0 });
      useBoundStore.getState().jumpToUnit(1);
      expect(useBoundStore.getState().lessonsCompleted).toBe(0);
    });
  });
});
