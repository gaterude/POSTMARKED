import test from "node:test";
import assert from "node:assert/strict";
import { postcardSchema, openDeliverySchema } from "../src/validators/postcard.js";
import { registerSchema } from "../src/validators/auth.js";
import { createOpaqueToken, hashToken } from "../src/utils/crypto.js";

test("registration normalizes email and enforces a long password", () => {
  const parsed = registerSchema.parse({
    email: "  PERSON@example.com ",
    displayName: "Postcard Sender",
    password: "a-long-test-password"
  });
  assert.equal(parsed.email, "person@example.com");
});

test("registration rejects short passwords", () => {
  assert.equal(registerSchema.safeParse({
    email: "person@example.com",
    displayName: "Person",
    password: "short"
  }).success, false);
});

test("postcard content is validated and email normalized", () => {
  const parsed = postcardSchema.parse({
    recipientEmail: " FRIEND@example.com ",
    senderDisplayName: "Sender",
    title: "A little hello",
    message: "Thinking of you."
  });
  assert.equal(parsed.recipientEmail, "friend@example.com");
  assert.equal(parsed.theme, "paper");
});

test("delivery token format is accepted and tokens are hashed", () => {
  const token = createOpaqueToken();
  assert.equal(openDeliverySchema.safeParse({ token }).success, true);
  assert.notEqual(hashToken(token), token);
  assert.equal(hashToken(token).length, 64);
});
