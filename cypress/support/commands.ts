// cypress/support/commands.ts

declare global {
  namespace Cypress {
    interface Chainable {
      /**
       * Selects the application language via UI automation or direct memory injection.
       * @param language The language string or identifier (e.g., 'en', 'es', 'fr')
       * @param options Configuration object. Set `skipUI: true` to inject state programmatically.
       */
      selectLanguage(language: string, options?: { skipUI?: boolean }): Chainable<void>;
    }
  }
}

Cypress.Commands.add('selectLanguage', (language: string, options = { skipUI: false }) => {
  if (options.skipUI) {
    // 1. Programmatic State Injection (Bypasses onboarding steps entirely)
    cy.window().then((win) => {
      // Example A: Traditional Browser Storage (e.g., localStorage or sessionStorage)
      win.localStorage.setItem('app_language', language);
      win.localStorage.setItem('onboarding_completed', 'true');
      
      // Example B: State Management injection (e.g., if your app exposes Redux on window)
      if ((win as any).store) {
        (win as any).store.dispatch({ type: 'SET_LANGUAGE', payload: language });
        (win as any).store.dispatch({ type: 'COMPLETE_ONBOARDING' });
      }
    });

    // Clean tracking marker in the Cypress test runner log
    Cypress.log({
      name: 'selectLanguage',
      displayName: 'LANG_INJECT',
      message: `State initialized to: ${language}`,
    });
  } else {
    // 2. UI-driven Automation (Simulates real user interaction on the landing page)
    cy.log(`Interacting with UI to select language: ${language}`);
    
    // Update these selectors to match your application's onboarding template
    cy.get('[data-testid="language-selector-dropdown"]').click();
    cy.get(`[data-testid="lang-option-${language}"]`).click();
    cy.get('[data-testid="onboarding-continue-btn"]').click();
  }
});
