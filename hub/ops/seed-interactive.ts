import { transaction } from "../features/store";
import { seed } from "../features/workspace";
import { interactive } from "../features/interactive";
import { addSamples } from "./interactive-samples";

async function prepare() {
  if (!interactive || !process.env.HUB_DATA_DIR || process.env.DATABASE_URL)
    throw Error("Provide an isolated interactive demo directory.");
  await transaction(seed, true, async (s: ReturnType<typeof seed>) => {
    addSamples(s);
  });
  await (globalThis as any).tofuStore.then(db => db.close());
}
prepare().catch(error => { console.error(error.message); process.exitCode = 1; });
