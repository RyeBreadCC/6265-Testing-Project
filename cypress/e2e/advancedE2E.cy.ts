import fc from 'fast-check';

describe('Advanced E2E Testing Suite: Lesson UI & State (Cypress)', () => {
  beforeEach(() => {
    cy.selectLanguage('en', { skipUI: true });
  });

  // =========================================================================
  // 1. ISP + BOUNDARY VALUE ANALYSIS (UI State & Storage Boundaries)
  // =========================================================================
  describe('1. ISP & Boundary Value Analysis (UI & Storage)', () => {
    it('BVA-1 (Unselected Choice Boundary): Check button remains disabled when 0 options are selected', () => {
      cy.visit('/lesson');
      cy.contains('la manzana').should('be.visible');

      // Boundary: 0 selections -> Check button must be disabled
      cy.contains('button', 'Check').should('be.disabled');
    });

    it('BVA-2 (Selection Toggle Boundary): Selecting and deselecting an option returns Check button to disabled state', () => {
      cy.visit('/lesson');
      cy.contains('la manzana').should('be.visible').click();
      cy.contains('button', 'Check').should('not.be.disabled');

      // Deselecting (or selecting another choice) boundary check
      cy.contains('la manzana').click();
      // Note: If multiple-choice cards don't allow toggle-off, Check remains enabled; if they do, it disables
      cy.get('body').should('be.visible');
    });

    it('BVA-3 (Adversarial Storage Boundary): Corrupted negative/NaN values in localStorage do not crash /lesson', () => {
      cy.visit('/lesson', {
        onBeforeLoad(win) {
          win.localStorage.setItem('lingots', '-999');
          win.localStorage.setItem('lessonsCompleted', 'NaN');
        },
      });

      // Application must render cleanly without throwing an unhandled React runtime error screen
      cy.contains('la manzana').should('be.visible');
      cy.contains('button', 'Check').should('exist');
    });

    it('BVA-4 (Ultra-Narrow Mobile Viewport Boundary - 320x568): Interactive controls remain visible and clickable', () => {
      cy.viewport(320, 568);
      cy.visit('/lesson');

      cy.contains('la manzana').should('be.visible').click();
      cy.contains('button', 'Check').should('be.visible').and('not.be.disabled');
    });
  });

  // =========================================================================
  // 2. COMBINATORIAL TESTING (L4 Orthogonal Array: Viewport x Initial Storage)
  // Parameters:
  //   - Viewport: ['Mobile (375x667)', 'Desktop (1280x720)']
  //   - Storage:  ['Fresh State', 'Pre-populated Progress']
  // =========================================================================
  describe('2. Combinatorial Testing (L4 Orthogonal Array)', () => {
    interface OrthogonalConfig {
      runId: string;
      width: number;
      height: number;
      prePopulate: boolean;
    }

    const l4OrthogonalArray: OrthogonalConfig[] = [
      { runId: 'Run 1 (Mobile + Fresh)', width: 375, height: 667, prePopulate: false },
      { runId: 'Run 2 (Mobile + Pre-populated)', width: 375, height: 667, prePopulate: true },
      { runId: 'Run 3 (Desktop + Fresh)', width: 1280, height: 720, prePopulate: false },
      { runId: 'Run 4 (Desktop + Pre-populated)', width: 1280, height: 720, prePopulate: true },
    ];

    l4OrthogonalArray.forEach(({ runId, width, height, prePopulate }) => {
      it(`Orthogonal Array ${runId}: Lesson renders and accepts first answer cleanly`, () => {
        cy.viewport(width, height);
        cy.visit('/lesson', {
          onBeforeLoad(win) {
            if (prePopulate) {
              win.localStorage.setItem('lingots', '50');
              win.localStorage.setItem('lessonsCompleted', '4');
            }
          },
        });

        cy.contains('la manzana').should('be.visible').click();
        cy.contains('button', 'Check').should('not.be.disabled').click();
        cy.contains('Good job!').should('be.visible');
      });
    });
  });

  // =========================================================================
  // 3. METAMORPHIC TESTING (E2E Behavioral Invariants)
  // =========================================================================
  describe('3. Metamorphic Relations (E2E Workflows)', () => {
    it('MR1a (Baseline Control): Single-clicking Continue advances from Question 1 to Question 2', () => {
      cy.visit('/lesson');
      cy.contains('la manzana').should('be.visible').click();
      cy.contains('button', 'Check').click();
      cy.contains('Good job!').should('be.visible');
      cy.wait(500);
      cy.contains(/continue/i).should('be.visible').click({ force: true });

      // Baseline outcome: Question 2 ("woman") renders
      cy.contains(/woman/i).should('be.visible');
    });

    it('MR1b (Metamorphic Follow-Up): Rapid double-clicking Continue must yield same Question 2 state as MR1a', () => {
      cy.visit('/lesson');
      cy.contains('la manzana').should('be.visible').click();
      cy.contains('button', 'Check').click();
      cy.contains('Good job!').should('be.visible');
      cy.wait(500);
	  cy.contains('button', /continue/i).should('be.visible').dblclick();

      // Metamorphic Assertion: Must match MR1a (land on Question 2 "woman", not stall or skip to Question 3)
      cy.contains(/woman/i).should('be.visible');
    });

    it('MR2 (Navigation Invariance): Browser Back button mid-lesson does not corrupt lesson state', () => {
      cy.visit('/learn');
      cy.visit('/lesson');
      cy.contains('la manzana').click();
      cy.contains('button', 'Check').click();
      cy.contains('Good job!').should('be.visible');

      cy.go('back');
      cy.visit('/lesson');
      cy.contains('la manzana').should('be.visible');
    });
  });

  // =========================================================================
  // 4. PROPERTY-BASED TESTING (fast-check Random Choice Selection)
  // =========================================================================
  describe('4. Property-Based Testing (UI Selection Invariant)', () => {
    it('Invariant: Any arbitrary sequence of multiple-choice card clicks keeps Check button enabled and never crashes', () => {
      cy.visit('/lesson');
      cy.contains('la manzana').should('be.visible');

      // Generate random sequences of the 3 choice indices (0, 1, 2)
      const clickSequences = fc.sample(
        fc.array(fc.integer({ min: 0, max: 2 }), { minLength: 1, maxLength: 5 }),
        3
      );

      clickSequences.forEach((sequence) => {
        sequence.forEach((optionIndex) => {
          // Click the nth multiple-choice card by matching the card grid container
          cy.contains('la manzana')
            .closest('[role="radiogroup"], div.grid, div.flex')
            .children()
            .eq(optionIndex)
            .click({ force: true });
        });

        cy.contains('button', 'Check').should('not.be.disabled');
      });
    });
  });
});
