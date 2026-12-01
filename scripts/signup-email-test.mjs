import assert from "node:assert/strict";
import { test } from "node:test";
import { createSignupEmail, normalizeSignupEmail } from "../lib/signup-email.js";

function fixture() {
  let state = {};
  let time = Date.UTC(2026, 11, 1);
  const service = createSignupEmail({
    read: async () => structuredClone(state),
    write: async (next) => { state = structuredClone(next); },
    now: () => time,
  });
  return { service, advance: (milliseconds) => { time += milliseconds; } };
}

test("verification binds the browser proof to one email and consumes it once", async () => {
  const { service } = fixture();
  const email = normalizeSignupEmail(" Student@Example.test ");
  const link = await service.issue(email);
  const { proof } = await service.confirm(link);
  const identity = { ip: "192.0.2.1", username: "student", phone: "", registeredNames: [] };
  assert.equal(await service.claim(proof, "other@example.test", identity), "unverified");
  assert.equal(await service.claim(proof, email, identity), "ok");
  assert.equal(await service.verifiedEmail(proof), "");
  assert.equal(await service.confirm(link), null);
});

test("one IP cannot fill more than two slots and reserved phone numbers are unique", async () => {
  const { service } = fixture();
  async function register(username, ip, phone, registeredNames) {
    const email = username + "@example.test";
    const { proof } = await service.confirm(await service.issue(email));
    return service.claim(proof, email, { ip, username, phone, registeredNames });
  }
  assert.equal(await register("second", "192.0.2.1", "9876500001", ["existing"]), "ok");
  assert.equal(await register("third", "192.0.2.1", "9876500002", ["existing"]), "limited");
  assert.equal(await register("other", "192.0.2.2", "9876500001", []), "duplicate");
});

test("the fifth creation notice starts a full 24-hour pause", async () => {
  const { service, advance } = fixture();
  for (let index = 0; index < 4; index++) assert.equal(await service.reserveAdminNotice("created"), true);
  advance(60000);
  assert.equal(await service.reserveAdminNotice("created"), true);
  assert.equal(await service.reserveAdminNotice("created"), false);
  assert.equal(await service.reserveAdminNotice("request"), false);
  advance(24 * 60 * 60000 - 1);
  assert.equal(await service.reserveAdminNotice("created"), false);
  advance(1);
  assert.equal(await service.reserveAdminNotice("created"), true);
});
