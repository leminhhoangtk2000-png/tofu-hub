export function Reports({ page, data, t }) {
  const report = data.admin.report,
    health = data.admin.health;
  const labels = {
    profiles: t("Hồ sơ", "Profiles"),
    submitted: t("Chờ xác nhận", "Pending"),
    confirmed: t("Đã xác nhận", "Confirmed"),
    unsubscribed: t("Đã hủy", "Unsubscribed"),
    entries: t("Bài gửi", "Entries"),
    attendance: t("Điểm danh", "Check-ins"),
    seats: t("Lượt đăng ký giải", "Cup seats"),
    guild: t("Discord · nhập tay", "Discord · manual"),
  };
  const reasons = {
    "Provider offline": "Chưa kết nối nhà cung cấp",
    "AI off": "AI đang tắt",
    "Feature off": "Tính năng đang tắt",
    "Arena banter off": "Đối đáp Arena đang tắt",
    "Daily limit 0": "Hạn mức ngày bằng 0",
    "Monthly limit": "Đã hết lượt tháng",
    "Feature limit": "Đã hết lượt của tính năng",
    "Budget unavailable": "Chưa có hoặc đã hết ngân sách",
  };
  const time = (n) => (n ? new Date(n).toLocaleString() : "—");
  const sync = health?.crm && (
    <div data-crm-status="" className="stack">
      <strong>
        {data.demo
          ? t("Demo · Không gửi CRM", "Demo · No CRM delivery")
          : !health.crm.configured
            ? t("CRM chưa bật", "CRM disabled")
            : !health.workerFresh
              ? t(
                  "Kiểm tra worker · quá 3 phút chưa cập nhật",
                  "Check worker · no heartbeat in 3 minutes",
                )
              : t(
                  "CRM đã cấu hình · Worker đang chạy",
                  "CRM configured · Worker running",
                )}
      </strong>
      <span>
        {t("Chưa đồng bộ", "Unsynced")} {health.crm.waiting} ·{" "}
        {t("Chờ xác nhận email", "Awaiting opt-in")} {health.crm.optIn} ·{" "}
        {t("Lỗi đang thử lại", "Retrying failures")} {health.crm.failed} ·{" "}
        {t("Lượt hủy chưa gửi", "Unsent withdrawals")} {health.crm.withdrawals}
      </span>
      <small>
        {t("Đồng bộ thành công gần nhất", "Last successful sync")} ·{" "}
        {time(health.crm.success)}
      </small>
    </div>
  );
  if (report && page === "overview")
    return (
      <section className="panel stack">
        <h2>KPI · {report.period}</h2>
        {data.demo && (
          <strong>
            {t(
              "Dữ liệu demo · Không dùng để chốt KPI",
              "Demo data · Exclude from pilot KPIs",
            )}
          </strong>
        )}
        {report.cohort && (
          <div className="stack" data-cohort="">
            <h3>{t("Hành trình của hồ sơ mới", "New profile funnel")}</h3>
            {Object.entries({
              profiles: labels.profiles,
              discord: t("Thành viên Discord", "Discord members"),
              active: t("Có hoạt động", "Participated"),
              joined: t("Còn đăng ký", "On waitlist"),
              confirmed: labels.confirmed,
            }).map(([key, label]) => (
              <div key={key} className="between">
                <span>{label}</span>
                <b>{report.cohort[key]}</b>
              </div>
            ))}
            <small>
              {t(
                "Mỗi dòng chỉ tính người ở dòng trên. Lọc theo ngày tạo và nguồn hồ sơ. Hoạt động gồm gửi bài, điểm danh hoặc vào giải trong kỳ. Trạng thái Discord và đăng ký tính ở hiện tại.",
                "Each row narrows the previous group. Filtered by profile creation and source. Activity includes posts, check-ins or cup registrations in this period. Membership and subscription reflect current status.",
              )}
            </small>
          </div>
        )}
        <div className="grid">
          {Object.entries(labels).map(([k, label]) => (
            <div className="between" key={k}>
              <span>{label}</span>
              <b>
                {report.totals[k]}
                {report.targets[k] ? " / " + report.targets[k] : ""}
              </b>
            </div>
          ))}
        </div>
        <small>
          {t(
            "Chỉ số theo kỳ bỏ qua bản ghi thiếu ngày. Số Discord nhập tay độc lập với bộ lọc. Số liệu tổng bên dưới chưa lọc.",
            "Dated reports exclude missing timestamps. Manual guild totals are independent of filters. Raw totals follow.",
          )}
        </small>
      </section>
    );
  if (report && page === "waitlist")
    return (
      <section className="panel stack">
        <h2>
          {t("Trạng thái theo nguồn đăng ký", "Signup sources")} ·{" "}
          {report.period}
        </h2>
        <small>
          {t(
            "Theo ngày đồng ý đăng ký, hiển thị trạng thái hiện tại.",
            "Grouped by signup date, showing current status.",
          )}{" "}
          · Source · campaign · medium · content
        </small>
        {sync}
        {!report.sources.length && (
          <p>{t("Chưa có lượt đăng ký.", "No signups.")}</p>
        )}
        {report.sources.map((x) => (
          <div className="stack" key={x.key}>
            <b>{x.label}</b>
            <span>
              {labels.submitted} {x.submitted} · {labels.confirmed}{" "}
              {x.confirmed} · {labels.unsubscribed} {x.unsubscribed}
            </span>
            <small>
              {t("Tỷ lệ đã xác nhận", "Confirmed share")} ·{" "}
              {Math.round(
                (100 * x.confirmed) /
                  (x.submitted + x.confirmed + x.unsubscribed),
              )}
              %
            </small>
          </div>
        ))}
      </section>
    );
  if (health && page === "settings")
    return (
      <section className="panel stack">
        <h2>{t("Tích hợp", "Integrations")}</h2>
        <span>Worker · {time(health.worker)}</span>
        {sync}
        {["crm", "discord"].map((k) => (
          <div key={k}>
            <b>
              {k.toUpperCase()} ·{" "}
              {health[k].paused
                ? t("Tạm dừng do tắt Sự kiện", "Paused while Events is off")
                : health[k].configured
                  ? t("Đã cấu hình", "Configured")
                  : t("Chưa bật", "Disabled")}
            </b>
            <p>
              {t("Đang chờ", "Pending")} {health[k].waiting} ·{" "}
              {t("Thành công gần nhất", "Last success")}{" "}
              {time(health[k].success)}
            </p>
            {k === "discord" && (
              <span>
                {t("Lỗi hoặc chưa rõ kết quả", "Failed or unknown")}{" "}
                {health[k].failed}
              </span>
            )}
          </div>
        ))}
      </section>
    );
  if (health?.ai && page === "ai")
    return (
      <section className="panel stack">
        <h2>{t("Trạng thái tháng này", "Monthly status")}</h2>
        {health.ai.map((x) => (
          <div key={x.key}>
            <b>
              {x.key} · {x.used} / {x.limit || data.admin.ai.monthly}
            </b>
            <p>
              {x.reasons.map((r) => t(reasons[r] || r, r)).join(" · ") ||
                t("Đã bật", "Enabled")}
            </p>
            <small>
              {t("Thành công gần nhất", "Last success")} · {time(x.success)}
            </small>
          </div>
        ))}
      </section>
    );
  return null;
}
