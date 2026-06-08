import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { cleanRoomDisclaimer, integrationDisclaimer, nonRegulatedDisclaimer } from "../src/content/disclaimers.js";

test("runtime disclaimers state clean-room and mocked-integration boundaries", () => {
  assert.match(cleanRoomDisclaimer, /Clean-room public demo/);
  assert.match(cleanRoomDisclaimer, /synthetic sample records/);
  assert.match(nonRegulatedDisclaimer, /does not deliver real consulting/);
  assert.match(integrationDisclaimer, /mocked/);
  assert.match(integrationDisclaimer, /cannot read, write, purchase, approve, or execute real business transactions/);
});

test("README documents setup and clean-room disclaimers", () => {
  const readme = readFileSync("README.md", "utf8");

  assert.match(readme, /npm install/);
  assert.match(readme, /npm run dev/);
  assert.match(readme, /Clean-room/i);
  assert.match(readme, /synthetic/i);
  assert.match(readme, /mocked/i);
  assert.match(readme, /does not deliver real consulting/i);
  assert.match(readme, /not a production operations platform/i);
});
