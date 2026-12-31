// Run through the shared browser queue. Every case starts with its own empty store.
import fs from "node:fs";
import { spawnSync } from "node:child_process";
import { join } from "node:path";
const all = [
  "journeys",
  ...new Set(
    [
      ...fs
        .readFileSync("qa/flows.mjs", "utf8")
        .matchAll(/includes\("--([a-z-]+)"\)/g),
    ].map((m) => m[1]),
  ),
];
const selection = process.argv.slice(2);
const core = [
  "admin",
  "config",
  "parity",
  "live",
  "ambience",
  "studio",
  "contribution",
];
const cases =
  selection[0] === "activities"
    ? all.filter((x) => x !== "journeys" && !core.includes(x))
    : selection[0] === "core"
      ? core
      : selection.length
        ? selection
        : all;
if (!cases.length || cases.some((x) => !all.includes(x)))
  throw Error("Unknown test group");
const folder = ".data/p0";
fs.mkdirSync(folder, { recursive: true });
for (const name of cases) {
  const path = join(folder, name + ".log");
  const log = fs.openSync(path, "w");
  const child = spawnSync(process.execPath, ["qa/flows.mjs", "--" + name], {
    stdio: ["ignore", log, log],
    env: {
      ...process.env,
      HUB_INTERACTIVE: "0",
      HUB_SHARED_PREVIEW: "0",
      HUB_CRM_ENABLE: "0",
      HUB_DISCORD_SEND: "0",
      HUB_AI_ENABLE: "0",
    },
  });
  fs.closeSync(log);
  const result = fs.readFileSync(path, "utf8");
  const pass = child.status === 0 && result.includes("REPORT []");
  console.log(pass ? "PASS" : "FAIL", name);
  if (!pass) process.exitCode = 1;
}
