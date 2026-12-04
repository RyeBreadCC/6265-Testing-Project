const setupActiveSession = () => {
  cy.viewport(1280, 900);

  // 1. Select a non-default language (French) on /register -> routes to /learn
  cy.visit("/register");
  cy.contains("French").click();
  cy.location("pathname").should("eq", "/learn");
  // Let Next.js finish its route-transition scroll so the lesson tooltip stays open
  cy.wait(300);

  // 2. Complete one lesson to earn > 0 XP & Streak in session memory
  cy.contains("button", "Show lesson").first().click({ scrollBehavior: false });
  cy.contains("a", "Start +10 XP")
    .should("be.visible")
    .and("have.attr", "href", "/lesson")
    .click({ scrollBehavior: false });
  cy.location("pathname", { timeout: 10000 }).should("eq", "/lesson");

  // Exercise 1
  cy.contains('[role="radio"]', "la manzana").click();
  cy.contains("button", /^Check$/).click();
  cy.contains("button", /^Continue$/).click();

  // Exercise 2
  cy.contains("button", /^The$/).click();
  cy.contains("button", /^boy$/).click();
  cy.contains("button", /^Check$/).click();
  cy.contains("button", /^Continue$/).click();

  // Summary screen -> return to /learn via client-side link
  cy.contains("h1", "Lesson Complete!").should("be.visible");
  cy.contains("a", /^Continue$/).click();
  cy.location("pathname").should("eq", "/learn");

  // 3. Create an in-memory profile so /leaderboard and /profile do not redirect to /
  cy.get("aside").contains("button", "Create a profile").click();
  cy.get("article.opacity-100").find('input[placeholder*="Name"]').type("Riley");
  cy.get("article.opacity-100").contains("button", "Create account").click();
  cy.get("aside").contains("button", "Create a profile").should("not.exist");
};

describe("KAN-17: Client-Side Routing & Session State Retention", () => {
  beforeEach(() => {
    setupActiveSession();
  });

  it("retains initialized XP, streak, and language across /learn, /leaderboard, /shop, and /profile", () => {
    // 1. Verify initial /learn stats (> 0 XP, Streak, and French selected)
    cy.location("pathname").should("eq", "/learn");
    cy.contains("French").should("be.visible");
    cy.contains("h3", "Earn 10 XP").parent().should("contain.text", "2 / 10");
    cy.get("aside span.text-orange-500").should("contain.text", "1");

    // 2. Navigate via visible sidebar link to /leaderboard (no hard page refresh)
    cy.get('nav a[href="/leaderboard"]').filter(":visible").click();
    cy.location("pathname").should("eq", "/leaderboard");
    cy.contains("h1", "Unlock Leaderboards!").should("be.visible");
    cy.contains("Complete 9 more lessons to start competing").should(
      "be.visible",
    );

    // 3. Navigate via visible sidebar link to /shop and confirm RightBar stats persist
    cy.get('nav a[href="/shop"]').filter(":visible").click();
    cy.location("pathname").should("eq", "/shop");
    cy.contains("h2", "Power-ups").should("be.visible");
    cy.contains("French").should("be.visible");
    cy.contains("h3", "Earn 10 XP").parent().should("contain.text", "2 / 10");
    cy.get("aside span.text-orange-500").should("contain.text", "1");

    // 4. Navigate via visible sidebar link to /profile and confirm user & streak persist
    cy.get('nav a[href="/profile"]').filter(":visible").click();
    cy.location("pathname").should("eq", "/profile");
    cy.contains("h1", "Riley").should("be.visible");
    cy.contains("Day streak").parent().should("contain.text", "1");

    // 5. Return via visible sidebar link to /learn and verify full-loop retention
    cy.get('nav a[href="/learn"]').filter(":visible").last().click();
    cy.location("pathname").should("eq", "/learn");
    cy.contains("French").should("be.visible");
    cy.contains("h3", "Earn 10 XP").parent().should("contain.text", "2 / 10");
    cy.get("aside span.text-orange-500").should("contain.text", "1");
  });
});