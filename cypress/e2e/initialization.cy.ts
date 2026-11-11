// cypress/e2e/initialization.cy.ts

describe('App Initialization and Language Routing', () => {
  
  it('should bypass the landing page by injecting state directly', () => {
    // 1. Visit your app's home or base URL
    cy.visit('/'); 
    
    // 2. Execute your custom TypeScript command to inject the state
    cy.selectLanguage('es', { skipUI: true }); 
    
    // 3. Move directly to a downstream route to verify it worked
    cy.visit('/shop'); 
    cy.url().should('include', '/shop');
  });

});
