describe("App", () => {
  it("returns a healthy API response", () => {
    cy.request("/api/health").its("status").should("eq", 200);
    cy.request("/api/health").its("body.ok").should("eq", true);
  });
});
