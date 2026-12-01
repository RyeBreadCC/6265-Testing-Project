
describe('KAN-10: Tests onboarding flow', () => {
  beforeEach(() => {
    cy.viewport(1280, 900);
    cy.visit('/');
  });

  it('tests the onboarding flow by choosing Spanish', () => {
    cy.contains('a', 'Get started').should('be.visible').click(); 
    cy.url().should('include', '/register');
    cy.get('h1').should('contain.text', 'I want to learn...') // h1 displays correctly
    cy.contains('a', 'Spanish').click();
    cy.url().should('include', '/learn');
    cy.get('aside').contains('div', 'Spanish').should('be.visible'); // language set to Spanish
    cy.get('aside').children().eq(0).children().eq(1).contains('span', '0').should('be.visible'); // streak set to 0
    cy.get('aside').children().eq(0).children().eq(2).contains('span', '0').should('be.visible'); // lingots set to 0
  });
});
