describe('Duolingo Word-Bank Assembly & Check Button State', () => {
  // Helper to click the active (non-disabled) tile for a given word
  const clickActiveWordTile = (wordText: string): void => {
    cy.contains('button:not(:disabled), [role="button"]:not([aria-disabled="true"])', new RegExp(`^${wordText}$`, 'i'))
      .should('be.visible')
      .click({ force: true });
  };

  // Advances past initial multiple-choice question(s) until a word-bank challenge renders
  const navigateToWordBankChallenge = (attempts = 0): void => {
    if (attempts > 5) {
      throw new Error('Could not reach a word-bank assembly exercise within 5 challenges.');
    }

    cy.wait(600);
    cy.get('body').then(($body) => {
      const bodyText = $body.text();

      // If we are on a multiple-choice question, answer it to reach the word-bank exercise
      if (bodyText.includes('Which one of these is')) {
        let answer = 'la manzana';
        if (bodyText.includes('"the boy"')) answer = 'el niño';
        if (bodyText.includes('"the woman"')) answer = 'la mujer';

        const flexiblePattern = answer.replace(/n|ñ/gi, '[nñ]');
        cy.contains(new RegExp(`^${flexiblePattern}$`, 'i'))
          .should('be.visible')
          .then(($el) => {
            cy.wrap($el).parent().click({ force: true });
            cy.wrap($el).click({ force: true });
          });

        cy.contains('button', 'Check').should('not.be.disabled').click();
        cy.wait(500);
        cy.contains(/continue/i).should('be.visible').click({ force: true });

        navigateToWordBankChallenge(attempts + 1);
      }
    });
  };

  beforeEach(() => {
    // 1. Bypass onboarding and start a fresh lesson
    cy.selectLanguage('en', { skipUI: true });
    cy.visit('/lesson');
    cy.get('body').should('be.visible');

    // 2. Advance to the word-bank assembly exercise
    navigateToWordBankChallenge();
  });

  it('toggles Check button disabled/enabled state as word tiles move between the bank and answer line', () => {
    // 1. Assert that with 0 tiles selected (empty answer line), "Check" is firmly disabled
    cy.contains('button', 'Check')
      .should('be.visible')
      .and('be.disabled')
      .and('have.attr', 'disabled');

    // Find visible, enabled word-bank buttons (filtering out disabled buttons and system controls)
    cy.get('button:visible:not(:disabled)')
      .filter((_, el) => {
        const txt = (el.textContent || '').trim();
        // Match real word tiles (letters only, e.g., "woman", "the", "boy")
        return /^[a-záéíóúñü]+$/i.test(txt) && !/^(check|continue|quit|skip)$/i.test(txt);
      })
      .then(($tiles) => {
        expect($tiles.length, 'Word bank should have at least 2 word tiles').to.be.at.least(2);

        const firstWord = ($tiles.eq(0).text() || '').trim();
        const secondWord = ($tiles.eq(1).text() || '').trim();

        // 2. Click word tiles to move them from the word bank to the answer line
        clickActiveWordTile(firstWord);

        // Assert "Check" button becomes enabled once a selection is made
        cy.contains('button', 'Check').should('not.be.disabled');

        // Add a second word tile to the answer line
        clickActiveWordTile(secondWord);
        cy.contains('button', 'Check').should('not.be.disabled');

        // 3. Click the placed tiles on the answer line to return them back to the bank
        clickActiveWordTile(secondWord);

        // With 1 tile still remaining on the answer line, "Check" stays enabled
        cy.contains('button', 'Check').should('not.be.disabled');

        // Remove the final placed tile so the answer line is empty (0 tiles) again
        clickActiveWordTile(firstWord);

        // 4. Assert "Check" returns to being disabled when 0 tiles remain on the answer line
        cy.contains('button', 'Check')
          .should('be.disabled')
          .and('have.attr', 'disabled');
      });
  });
});
