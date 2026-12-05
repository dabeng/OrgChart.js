describe('Demo explorer', () => {
  it('shows the example introduction once and keeps the original source', () => {
    cy.visit('demo/index.html#ul-datasource');
    cy.get('#description').should('contain.text', 'nested UL markup');
    cy.get('.preview-panel .panel-heading, .source-hint').should('not.exist');
    cy.get('.source-tabs').should('not.be.visible');
    cy.get('#preview').its('0.contentDocument.body').find('.demo-notes').should('not.be.visible');
    cy.get('#preview').its('0.contentDocument.body').find('.orgchart .node').should('exist');
    cy.get('#source').should('contain.text', 'UL Datasource Demo');
    cy.get('.source-panel pre').should('have.css', 'background-color', 'rgb(245, 245, 245)');
    cy.get('#copy').should('be.enabled');
  });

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

  it('keeps the full-width header and current preview when the directory is collapsed', () => {
    cy.viewport(1200, 800);
    cy.visit('demo/index.html#pan-zoom');
    cy.get('header h1').should('have.text', 'OrgChart.js');
    cy.get('header').should(($header) => {
      expect($header[0].getBoundingClientRect().width).to.equal($header[0].ownerDocument.documentElement.clientWidth);
    });
    cy.get('header #menu[aria-expanded="true"]').click();
    cy.get('#sidebar').should('not.be.visible');
    cy.get('main').should(($main) => expect($main[0].getBoundingClientRect().left).to.equal(0));
    cy.get('header a').should('have.length', 1).and('have.text', 'GitHub')
      .and('have.attr', 'href', 'https://github.com/dabeng/OrgChart.js');
    cy.get('header #menu[aria-label="Expand demos"]').click();
    cy.get('#sidebar').should('be.visible');
    cy.get('nav [aria-current="page"]').should('have.attr', 'data-id', 'pan-zoom');
  });

  it('opens the narrow-screen directory and closes it after selecting a demo', () => {
    cy.viewport(390, 844);
    cy.visit('demo/index.html#pan-zoom');
    cy.get('#source-name').should('have.text', 'pan-zoom.html');
    cy.get('#sidebar').should('not.be.visible');
    cy.get('#menu').click().should('have.attr', 'aria-expanded', 'true');
    cy.get('nav a[data-id="minimap"]').click();
    cy.get('#sidebar').should('not.be.visible');
    cy.get('#menu').should('have.attr', 'aria-expanded', 'false');
    cy.get('#source-name').should('have.text', 'minimap.html');
  });
});
