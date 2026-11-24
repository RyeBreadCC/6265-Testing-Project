describe('Lesson Exercises - Multiple Choice and Word-Builder Handling', () => {
  beforeEach(() => {
    // 1. Programmatically inject language state to bypass onboarding instantly
    cy.selectLanguage('en', { skipUI: true });

    // 2. Start the lesson
    cy.visit('/lesson');
  });

  it('should verify correct and incorrect handling with dynamic UI banner updates', () => {
    cy.get('body').should('be.visible');

    // --- 1. TEST CORRECT MULTIPLE-CHOICE ANSWER ---
    cy.contains('la manzana').should('be.visible').click();
    cy.contains('button', 'Check').click();
    cy.contains('Good job!').should('be.visible');

    // Transition to the next challenge
    cy.wait(500);
    cy.contains(/continue/i).should('be.visible').click({ force: true });


    // --- 2. TEST INCORRECT WORD-BUILDER ANSWER ---
    cy.wait(1000); // Give the sentence-builder component time to fully render

    // Select the incorrect word block "woman"
    cy.contains(/woman/i)
      .should('be.visible')
      .then(($el) => {
        cy.wrap($el).parent().click({ force: true });
        cy.wrap($el).click({ force: true });
      });

    // Submit the incorrect selection
    cy.contains('button', 'Check').should('not.be.disabled').click();

    // Assert red error banner elements render perfectly
    cy.contains('Correct solution:').should('be.visible');
    cy.contains('The boy').should('be.visible');

    // Handle the final animation layout transition
    cy.wait(500);
    cy.contains(/continue/i).should('be.visible').click({ force: true });
  });
});
