describe('template spec', () => {
  it('passes', () => {
    // Visits baseUrl + '/'
    cy.visit('/');

    // Accesses API_URL via Cypress.env()
    const apiUrl = Cypress.env('API_URL');
    // new URL arma bien la ruta tenga o no barra final API_URL
    cy.request(new URL('/health', apiUrl).href);
  });
});