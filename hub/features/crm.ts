// The recipient must deduplicate requests by id and revision. An accepted
// signup is not a confirmed subscription. Re-check it with the same key.
export function crmReady(env = process.env) {
  return (
    env.HUB_DEMO !== "1" &&
    env.HUB_CRM_ENABLE === "1" &&
    !!env.HUB_CRM_URL?.startsWith("https://") &&
    !!env.HUB_CRM_KEY
  );
}
export async function syncLead(
  run: (fn: (core: any) => any) => Promise<any>,
  env = process.env,
  send = fetch,
) {
  if (!crmReady(env)) return;
  const lead = await run((s) => {
    const now = Date.now();
    const l = s.leads
      .filter((x) => x.synced !== (x.revision || 0) && !(x.retryAt > now))
      .sort(
        (a, b) =>
          Number(b.status === "unsubscribed" && !b.retryAt) -
            Number(a.status === "unsubscribed" && !a.retryAt) ||
          (a.retryAt || 0) - (b.retryAt || 0),
      )[0];
    if (!l) return;
    l.retryAt = now + 60000;
    return {
      id: l.id,
      email: l.email,
      consent: l.consent,
      consentVersion: l.consentVersion,
      withdrawnAt: l.status === "unsubscribed" ? l.withdrawnAt : undefined,
      source: l.source,
      signupSource: l.signupSource,
      campaign: l.campaign,
      touch: l.touch,
      revision: l.revision || 0,
      status: l.status,
    };
  });
  if (!lead) return;
  const commit = (fn: (l: any, s: any) => void) =>
    run((s) => {
      const l = s.leads.find((x) => x.id === lead.id);
      if (
        l &&
        (l.revision || 0) === lead.revision &&
        l.synced !== lead.revision
      )
        fn(l, s);
    });
  const retry = (reason: string) =>
    commit((l) => {
      l.failure = reason;
      l.attempts = Math.min(7, (l.attempts || 0) + 1);
      l.retryAt = Date.now() + Math.min(3600000, 60000 * 2 ** (l.attempts - 1));
    });
  let res: Response;
  try {
    res = await send(env.HUB_CRM_URL!, {
      method: "POST",
      redirect: "error",
      signal: AbortSignal.timeout(8000),
      headers: {
        Authorization: "Bearer " + env.HUB_CRM_KEY,
        "Content-Type": "application/json",
        "Idempotency-Key": lead.id + "-" + lead.revision,
      },
      body: JSON.stringify(lead),
    });
  } catch (e) {
    await retry("network");
    throw e;
  }
  if (!res.ok) {
    await retry("HTTP " + res.status);
    return;
  }
  const result = await res.json().catch(() => null);
  if (!result || result.id !== lead.id || result.revision !== lead.revision) {
    await retry("invalid receipt");
    return;
  }
  if (result.status === "pending" && lead.status === "submitted") {
    await commit((l) => {
      l.awaitingOptIn = true;
      l.retryAt = Date.now() + 900000;
      delete l.failure;
      delete l.attempts;
    });
    return;
  }
  if (
    result.status !==
    (lead.status === "unsubscribed" ? "unsubscribed" : "confirmed")
  ) {
    await retry("unexpected status");
    return;
  }
  await commit((l, s) => {
    l.status = result.status;
    s.lastSync = Date.now();
    if (l.status === "confirmed") l.confirmedAt = s.lastSync;
    l.synced = lead.revision;
    delete l.retryAt;
    delete l.failure;
    delete l.attempts;
    delete l.awaitingOptIn;
  });
}
