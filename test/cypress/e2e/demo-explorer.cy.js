describe('Demo explorer', () => {
  it('switches the preview and original source, and supports search and history', () => {
    cy.visit('demo/index.html');
    cy.get('#source').should('contain', 'datasource');
    cy.get('#preview').its('0.contentDocument.body').find('.orgchart .node').should('exist');
    cy.get('#demo-search').type('minimap');
    cy.get('nav a[data-id="minimap"]').click();
    cy.get('nav a[data-id="minimap"]').should('have.attr', 'aria-current', 'page');
    cy.get('#source-name').should('have.text', 'minimap.html');
    cy.get('#source').should('contain', 'minimap');
    cy.get('#preview').its('0.contentDocument.body').find('.orgchart .node').should('exist');
    cy.go('back');
    cy.get('#source-name').should('have.text', 'local-datasource.html');
    cy.get('#source').should('contain', 'datasource');
  });

  it('can hide and restore the directory on a narrow screen', () => {
    cy.viewport(390, 844);
    cy.visit('demo/index.html#pan-zoom');
    cy.get('#source-name').should('have.text', 'pan-zoom.html');
    cy.get('#menu').click().should('have.attr', 'aria-expanded', 'false');
    cy.get('#sidebar').should('not.be.visible');
    cy.get('#menu').click().should('have.attr', 'aria-expanded', 'true');
    cy.get('#sidebar').should('be.visible');
  });
});
