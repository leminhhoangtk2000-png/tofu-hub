// Offline configuration validation. Report names only.
import { pathToFileURL } from "node:url";
export function inspect(env, full = false, community = false) {
  const errors = new Set(),
    disabled = [];
  function check(name, valid = (v) => !!v.trim()) {
    if (!valid(env[name] || "")) errors.add(name);
  }
  const https = (value) => {
    try {
      const u = new URL(value);
      return (
        u.protocol === "https:" &&
        !u.username &&
        !u.password &&
        !u.hostname.endsWith(".test") &&
        !u.hostname.endsWith(".invalid")
      );
    } catch {
      return false;
    }
  };
  const origin = (value) =>
    https(value) && /^https:\/\/[^/?#]+\/?$/.test(value);
  const snowflake = (value) => /^\d{17,20}$/.test(value);
  const positive = (value) =>
    Number.isFinite(Number(value)) && Number(value) > 0;
  for (const key of ["HUB_DEMO", "HUB_INTERACTIVE", "HUB_SHARED_PREVIEW"])
    if (env[key] === "1") errors.add(key);
  if (!env.DATABASE_URL)
    check("POSTGRES_PASSWORD", (v) => /^[a-zA-Z0-9]{16,}$/.test(v));
  else {
    check("DATABASE_URL", (v) => /^postgres(ql)?:\/\/.+/.test(v));
    check("HUB_DATA_DIR");
  }
  check("HUB_PUBLIC_URL", origin);
  check("NEXT_PUBLIC_SUPABASE_URL", origin);
  check(
    "NEXT_PUBLIC_SUPABASE_ANON_KEY",
    (v) => !!v.trim() && !v.startsWith("sb_secret_"),
  );
  check("HUB_OWNER_ID", (v) =>
    /^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/i.test(v),
  );
  check("NEXT_PUBLIC_DISCORD_INVITE", (v) =>
    /^https:\/\/(?:discord\.gg\/|discord\.com\/invite\/)[\w-]+/.test(v),
  );
  check("TOFU_DISCORD_GUILD_ID", snowflake);
  check("TOFU_DISCORD_BOT_TOKEN");
  for (const key of ["HUB_DISCORD_SEND", "HUB_CRM_ENABLE", "HUB_AI_ENABLE"]) {
    if (env[key] !== "1") {
      disabled.push(key);
      if (community && key !== "HUB_AI_ENABLE") errors.add(key);
      if (!full && (!community || key === "HUB_AI_ENABLE")) continue;
    }
    if (key === "HUB_DISCORD_SEND")
      check("TOFU_DISCORD_ANNOUNCEMENT_CHANNEL_ID", snowflake);
    if (key === "HUB_CRM_ENABLE") {
      check("HUB_CRM_URL", https);
      check("HUB_CRM_KEY");
    }
    if (key === "HUB_AI_ENABLE") {
      check("HUB_AI_MODEL");
      check("HUB_AI_KEY");
      check("HUB_AI_ENDPOINT", https);
      check("HUB_AI_MAX_REQUEST_USD", positive);
      check("HUB_AI_MONTHLY_USD", positive);
    }
  }
  return { errors: [...errors], disabled };
}
if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(process.argv[1]).href
) {
  const full = process.argv.includes("--full");
  const { errors, disabled } = inspect(
    process.env,
    full,
    process.argv.includes("--community"),
  );
  console.log("Missing or invalid configuration:", errors.join(", ") || "none");
  console.log("Disabled integrations:", disabled.join(", ") || "none");
  console.log(
    "Offline check only. No credentials, providers or callback routes verified.",
  );
  process.exitCode = errors.length || (full && disabled.length) ? 1 : 0;
}
