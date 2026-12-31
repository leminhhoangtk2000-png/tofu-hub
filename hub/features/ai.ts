export const provider = () =>
  !!(
    process.env.HUB_AI_ENDPOINT &&
    process.env.HUB_AI_KEY &&
    process.env.HUB_AI_MODEL &&
    process.env.HUB_AI_ENABLE === "1" &&
    process.env.HUB_DEMO !== "1"
  );
export function gateway(core: any, user: any) {
  return async (purpose: string, instruction: string, input: string) => {
    const cfg = core.ai;
    if (
      !user ||
      !provider() ||
      !cfg.active ||
      !["training", "banter", "analysis"].includes(purpose) ||
      !cfg[purpose]
    )
      return null;
    const now = new Date().toISOString(),
      day = now.slice(0, 10),
      month = day.slice(0, 7);
    const logs = core.usage;
    const preferences = core.configuration?.coaching?.live;
    if (
      preferences?.[purpose] &&
      logs.filter((x) => x.purpose === purpose && x.day.startsWith(month))
        .length >= preferences[purpose]
    )
      return null;
    if (preferences?.tone) instruction += " Tone: " + preferences.tone + ".";
    if (
      logs.filter((x) => x.day === day && x.user === user.id).length >=
        cfg.daily ||
      logs.filter((x) => x.day.startsWith(month)).length >= cfg.monthly
    )
      return null;
    const cost = Number(process.env.HUB_AI_MAX_REQUEST_USD),
      cap = Number(process.env.HUB_AI_MONTHLY_USD);
    if (
      !Number.isFinite(cost) ||
      !Number.isFinite(cap) ||
      cost <= 0 ||
      logs
        .filter((x) => x.day.startsWith(month))
        .reduce((sum, x) => sum + (x.cost ?? cost), cost) > cap
    )
      return null;
    const entry = {
      at: Date.now(),
      cost,
      day,
      purpose,
      user: user.id,
      ok: false,
    };
    logs.push(entry);
    try {
      const response = await fetch(process.env.HUB_AI_ENDPOINT, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: "Bearer " + process.env.HUB_AI_KEY,
        },
        signal: AbortSignal.timeout(12000),
        body: JSON.stringify({
          model: process.env.HUB_AI_MODEL,
          messages: [
            { role: "system", content: instruction },
            { role: "user", content: input.slice(0, 12000) },
          ],
          max_tokens: 900,
        }),
      });
      if (!response.ok) return null;
      const out = await response.json();
      const text = out.choices?.[0]?.message?.content;
      if (typeof text !== "string") return null;
      entry.ok = true;
      return text;
    } catch {
      return null;
    }
  };
}
