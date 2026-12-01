// KAN-15: Verify XP is awarded on lesson completion, not on quitting.
// Based on the app's current two-question lesson and Zustand XP logic.

describe('KAN-15: XP on lesson completion and quit', () => {
  // Start each scenario in a fresh browser page with an empty in-memory store.
  beforeEach(() => {
    cy.viewport(1280, 900);
    cy.visit('/learn');
    cy.contains('h2', 'Daily Quests').should('be.visible');
    cy.contains('h3', 'Earn 10 XP').parent().should('contain.text', '0 / 10');
  });

  const startLesson = () => {
    // Use client-side navigation, rather than cy.visit('/lesson'), so that
    // the same in-memory Zustand store is preserved throughout the test.
    // Scroll to the lesson tile BEFORE opening its tooltip. The app closes
    // tooltips on window scroll, so avoid Cypress auto-scrolling on the link.
	// Scroll window to the very top so the first lesson button sits naturally
	// below the 58px fixed header, and let scroll events settle.
	cy.scrollTo('top');
	cy.wait(100);
	
	cy.contains('button', 'Show lesson')
	  .first()
	  .should('be.visible')
	  .click({ scrollBehavior: false });
	
	// Target the visible tooltip link opened above
	cy.contains('a', 'Start +10 XP')
	  .filter(':visible')
	  .should('have.attr', 'href', '/lesson')
	  .click({ scrollBehavior: false });
	
    cy.location('pathname', { timeout: 10000 }).should('eq', '/lesson');
  };

  const completeFirstExercise = () => {
    cy.contains('[role="radio"]', 'la manzana').click();
    cy.contains('button', /^Check$/).click();
    cy.contains('button', /^Continue$/).click();
    cy.get('[role="progressbar"]').should('have.attr', 'aria-valuenow', '0.5');
  };

  it('awards session XP after all exercises and returning to /learn', () => {
    startLesson();
    completeFirstExercise();

    cy.contains('button', /^The$/).click();
    cy.contains('button', /^boy$/).click();
    cy.contains('button', /^Check$/).click();
    cy.contains('button', /^Continue$/).click();

    cy.contains('h1', 'Lesson Complete!').should('be.visible');
    cy.contains('h2', 'Total XP').parent().should('contain.text', '2');

    // XP is actually added when Continue is clicked on the summary screen.
    cy.contains('a', /^Continue$/).click();
    cy.url().should('include', '/learn');
    cy.contains('h3', 'Earn 10 XP').parent().should('contain.text', '2 / 10');
  });

  it('awards zero XP when quitting at 50% progress', () => {
    startLesson();
    completeFirstExercise();

    cy.contains('button', 'Exit lesson').click();
    cy.contains('h2', 'Are you sure you want to quit?').should('be.visible');
    cy.contains('a', /^Quit$/).click();

    cy.url().should('include', '/learn');
    cy.contains('h3', 'Earn 10 XP').parent().should('contain.text', '0 / 10');
  });
});
