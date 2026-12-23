import assert from "node:assert/strict";

export function assertTestDatabase() {
  assert.equal(
    process.env.NODE_ENV,
    "test",
    "Refusing to run integration tests outside NODE_ENV=test."
  );

  let databaseUrl;

  try {
    databaseUrl = new URL(process.env.DATABASE_URL);
  } catch {
    assert.fail("DATABASE_URL is missing or invalid.");
  }

  assert.equal(
    databaseUrl.pathname,
    "/postmarked_test",
    "Refusing to run integration tests against a database other than postmarked_test."
  );
}
