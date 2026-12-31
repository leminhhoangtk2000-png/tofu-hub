import assert from "node:assert/strict";
import test from "node:test";
import { inspect } from "../ops/preflight.mjs";
test("pilot readiness separates optional integrations and never prints configuration values", () => {
  const base = {
    HUB_PUBLIC_URL: "https://hub.example.org",
    DATABASE_URL: "postgresql://localhost/pilot",
    HUB_DATA_DIR: "/media",
    NEXT_PUBLIC_SUPABASE_URL: "https://login.example.org",
    NEXT_PUBLIC_SUPABASE_ANON_KEY: "public",
    HUB_OWNER_ID: "12ab0000-0000-0000-0000-000000000010",
    NEXT_PUBLIC_DISCORD_INVITE: "https://discord.gg/sample",
    TOFU_DISCORD_BOT_TOKEN: "local-fixture",
    TOFU_DISCORD_GUILD_ID: "100000000000000000",
  };
  assert.deepEqual(inspect(base).errors, []);
  const missing = inspect(base, true);
  assert.equal(missing.disabled.length, 3);
  assert.ok(missing.errors.includes("HUB_CRM_KEY"));
  assert.ok(!JSON.stringify(missing).includes("local-fixture"));
  const invalid = inspect({
    ...base,
    HUB_AI_ENABLE: "1",
    HUB_DEMO: "1",
    HUB_AI_MONTHLY_USD: "0",
    HUB_AI_ENDPOINT: "http://example.org",
  });
  for (const key of ["HUB_DEMO", "HUB_AI_MONTHLY_USD", "HUB_AI_ENDPOINT"])
    assert.ok(invalid.errors.includes(key));
});

test("community requires live CRM and Discord delivery independently from AI", () => {
  const result = inspect(
    { HUB_INTERACTIVE: "1", HUB_SHARED_PREVIEW: "1" },
    false,
    true,
  );
  for (const k of [
    "HUB_INTERACTIVE",
    "HUB_SHARED_PREVIEW",
    "HUB_CRM_ENABLE",
    "HUB_CRM_URL",
    "HUB_DISCORD_SEND",
    "TOFU_DISCORD_ANNOUNCEMENT_CHANNEL_ID",
  ])
    assert.ok(result.errors.includes(k));
  assert.ok(!result.errors.includes("HUB_AI_KEY"));
});
