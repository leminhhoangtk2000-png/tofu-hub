import { Reports } from "./config/Reports";
import { choices } from "./config/content";
import { Panels } from "./config/Editor";
import { Tracking } from "./config/Tracking";
import { MemberAccess } from "./admin/MemberAccess";
import css from "./admin.module.css";
import {
  Cpu,
  ArrowLeft,
  Languages,
  Download,
  ClipboardList,
  ArrowUpRight,
  UserRound,
  FlaskConical,
  Search,
} from "lucide-react";
import { useState } from "react";
import {
  access,
  modules,
  shells,
  visibilityLevels,
  adminLimits,
} from "./shared";
import { navigation, highlights, overviewStats } from "./admin/catalog";
function csv(rows: any[][], name: string) {
  const lines = rows
    .map((row) =>
      row
        .map(
          (v) =>
            '"' +
            String(v)
              .replace(/^([=+@\-\t\r])/, "'$1")
              .replaceAll('"', '""') +
            '"',
        )
        .join(","),
    )
    .join("\r\n");
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([lines], { type: "text/csv" }));
  a.download = name + ".csv";
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 5000);
}
export default function Admin({
  lang,
  language,
  data,
  component,
  core,
  id,
  go,
  busy,
  notify,
}) {
  const t = (v, e) => (lang === "vi" ? v : e);
  const a = data.admin,
    u = data.me,
    can = (k) => access(u, k);
  const { groups, items, current } = navigation(t, can, id);
  const active = current.id;
  const [codes, setCodes] = useState([]);
  const [query, search] = useState("");
  function form(op, callback?) {
    return async (e) => {
      e.preventDefault();
      const form = new FormData(e.currentTarget);
      for (const field of e.currentTarget.querySelectorAll(
        'input[type="datetime-local"]',
      )) {
        if (field.name && field.value)
          form.set(field.name, new Date(field.value).toISOString());
      }
      const r = await core(op, {
        ...Object.fromEntries(form),
        permissions: form.getAll("permissions"),
      });
      if (r) {
        notify(t("Đã lưu", "Saved"));
        callback?.(r);
      }
    };
  }
  const save = (
    <button disabled={busy} className="primary">
      {t("Lưu", "Save")}
    </button>
  );
  const selectShell = (
    <label className={css.field}>
      Shell
      <select name="shell">
        {shells.slice(1).map((x) => (
          <option key={x}>{x}</option>
        ))}
      </select>
    </label>
  );

  const navLabel = t("Khu vực quản trị", "Admin section");

  function overview() {
    const stats = overviewStats(data);
    const number = new Intl.NumberFormat(lang);
    const names = new Map<string, string>(a.users.map((m) => [m.id, m.name]));
    return (
      <>
        {data.demo && (
          <div className={css.notice}>
            <FlaskConical size={16} />
            {t(
              "Dữ liệu thử trên máy này. Không tính vào KPI cộng đồng.",
              "Local test data. Exclude these counts from community KPIs.",
            )}
          </div>
        )}
        <dl className={css.metrics}>
          {highlights(t).map(({ key, icon: Icon, label }) => (
            <div key={key}>
              <dt>
                <Icon size={19} />
                {label}
              </dt>
              <dd>
                {Number.isFinite(stats[key]) ? number.format(stats[key]) : "—"}
              </dd>
            </div>
          ))}
        </dl>
        <div className={css.summaries}>
          {items.map(({ id, icon: Icon, label, metrics }) => {
            const available = metrics?.filter(({ key }) =>
              Number.isFinite(stats[key]),
            );
            if (!available?.length) return null;
            return (
              <section key={id} className="panel">
                <h2>
                  <a href={"#admin/" + id}>
                    <Icon size={20} />
                    {label}
                    <ArrowUpRight size={18} />
                  </a>
                </h2>
                <dl>
                  {available.map(({ key, label, attention }) => (
                    <div key={key}>
                      <dt>{label}</dt>
                      <dd data-attention={attention && stats[key] > 0}>
                        {number.format(stats[key])}
                      </dd>
                    </div>
                  ))}
                </dl>
              </section>
            );
          })}
        </div>
        <div className={css.usage}>
          <Cpu size={17} />
          {t("Lượt AI", "AI requests")}
          <b>{number.format(stats.ai)}</b>
        </div>
        {can("manage") && (
          <details className="panel">
            <summary>
              <ClipboardList size={18} />{" "}
              {t("Lịch sử thao tác", "Activity log")}
            </summary>
            {!a.audit.length && (
              <p>{t("Chưa có thao tác.", "No activity yet.")}</p>
            )}
            {a.audit.map((x, i) => (
              <div className={css.log} key={i}>
                <time>{new Date(x.at).toLocaleString(lang)}</time>
                <b>{names.get(x.id) || "—"}</b>
                <span>{x.action}</span>
              </div>
            ))}
          </details>
        )}
      </>
    );
  }
  function memberList() {
    const members = a.users.filter((m) =>
      [m.name, m.id].some((x) =>
        x.toLowerCase().includes(query.trim().toLowerCase()),
      ),
    );
    return (
      <>
        <label className={css.search}>
          <Search size={18} />
          <input
            type="search"
            value={query}
            aria-label={t("Tìm thành viên", "Find members")}
            onChange={(e) => search(e.target.value)}
            placeholder={t(
              "Tìm theo tên hoặc ID",
              "Find a member by name or ID",
            )}
          />
        </label>
        <div role="status">
          {members.length
            ? t(members.length + " thành viên", members.length + " members")
            : t(
                "Không có kết quả. Thử tên hoặc ID khác.",
                "No matches. Try another name or ID.",
              )}
        </div>
        {members.map((m) => (
          <details key={m.id} className="panel">
            <summary>
              {m.name} <small>{m.role || m.shell}</small>{" "}
              {m.blocked && (
                <strong className={css.blocked}>
                  {t("Đã khóa", "Suspended")}
                </strong>
              )}
              {m.pioneer && <small>Pioneer</small>}
            </summary>
            <small>{m.id}</small>
            {can("manage") &&
              m.id !== u.id &&
              m.role !== "owner" &&
              (u.role === "owner" || m.role === "member") && (
                <MemberAccess
                  key={JSON.stringify([
                    m.role,
                    m.permissions,
                    m.pioneer,
                    m.blocked,
                  ])}
                  member={m}
                  owner={u.role === "owner"}
                  t={t}
                  onSubmit={form("access")}
                  save={save}
                />
              )}
            <form onSubmit={form("grant")} className="row">
              <h3>
                {t("Cấp Shell cho thành viên", "Grant a shell to this member")}
              </h3>
              <input type="hidden" name="target" value={m.id} />
              {selectShell}
              <label>
                {t("Số ngày", "Days")}{" "}
                {can("grant") ? t("(0 = vĩnh viễn)", "(0 = permanent)") : ""}
                <input
                  type="number"
                  name="days"
                  defaultValue="3"
                  min={can("grant") ? 0 : 1}
                  max={adminLimits.grantDays}
                  required
                />
              </label>
              <input
                aria-label={t("Lý do", "Reason")}
                name="reason"
                required
                placeholder={t("Lý do / mã đơn hàng", "Reason / order ID")}
              />
              <button disabled={busy} className="primary">
                {t("Cấp Shell", "Grant shell")}
              </button>
            </form>
            {can("grant") && (
              <form className="row" onSubmit={form("revoke")}>
                <input type="hidden" name="target" value={m.id} />
                {selectShell}
                <button disabled={busy} className={css.danger}>
                  {t("Thu hồi quyền Shell", "Revoke shell")}
                </button>
              </form>
            )}
          </details>
        ))}
      </>
    );
  }
  function settings() {
    const labels = {
      collection: t("Bộ sưu tập Shell", "Shell collection"),
      waitlist: t("Danh sách chờ", "Waitlist"),
      ...Object.fromEntries(items.map((item) => [item.id, item.label])),
    };
    const visibility = {
      public: t("Mọi người", "Everyone"),
      beta: t("Pioneer và quản trị viên", "Pioneers and admins"),
      internal: t("Chỉ nhân sự", "Staff only"),
      off: t("Tắt", "Off"),
    };
    return (
      <>
        <div className="panel stack">
          <h2>{t("Quyền truy cập", "Availability")}</h2>
          <small>
            {t(
              "Thay đổi ở đây có hiệu lực ngay.",
              "Changes here take effect immediately.",
            )}
          </small>
          {(data.gallery?.campaigns.some(
            (q) => q.live && !q.resultsAt && q.voteUntil > Date.now(),
          ) ||
            data.events?.items.some(
              (x) => x.published && !x.cancelled && x.end > Date.now(),
            ) ||
            data.arena?.cups.some(
              (x) => !["Cancelled", "Published"].includes(x.round),
            )) && (
            <strong>
              {t(
                "Có hoạt động chưa kết thúc. Tắt module sẽ chặn truy cập và có thể dừng tác vụ nền. Để chỉ đóng đăng ký, dùng Quyền theo tính năng.",
                "Activities are still open. Disabling a module blocks access and may pause background jobs. Use feature audiences to close sign-ups only.",
              )}
            </strong>
          )}
          {modules.map((k) => (
            <label className="between" key={k}>
              {labels[k] ?? k}
              <select
                name={k}
                disabled={busy}
                value={a.flags[k]}
                onChange={async (e) => {
                  const value = e.target.value;
                  if (await core("flags", { key: k, value }))
                    notify(
                      t("Đã cập nhật quyền truy cập", "Availability updated"),
                    );
                }}
              >
                {visibilityLevels.map((v) => (
                  <option key={v} value={v}>
                    {visibility[v] ?? v}
                  </option>
                ))}
              </select>
            </label>
          ))}
        </div>
        <form className="panel stack" onSubmit={form("cms")}>
          <h2>Tofu Town</h2>
          <label>
            {t("Thông báo Town", "Town notice")}
            <input
              name="banner"
              maxLength={adminLimits.banner}
              defaultValue={data.banner}
            />
          </label>
          <label>
            {t("URL cửa hàng", "Store URL")}
            <input
              type="url"
              name="store"
              placeholder="https://"
              pattern="https://.*"
              maxLength={adminLimits.store}
              defaultValue={a.savedStore ?? data.store}
            />
          </label>
          {save}
        </form>
      </>
    );
  }
  function shellTools() {
    return (
      <>
        {can("manage") && (
          <form className="panel row" onSubmit={form("trial")}>
            <h3>{t("Mở dùng thử", "Public trial")}</h3>
            {selectShell}
            <label>
              {t("Số ngày", "Days")}
              <input
                name="days"
                type="number"
                defaultValue="3"
                min="1"
                max={adminLimits.trialDays}
              />
            </label>
            <label>
              {t("Cách tính", "Duration")}
              <select name="mode">
                <option value="fixed">
                  {t("Hết hạn cùng lúc", "Shared end")}
                </option>
                <option value="activation">
                  {t("Từ lúc nhận", "From activation")}
                </option>
              </select>
            </label>
            <label>
              {t("Mở nhận", "Opens")}
              <input type="datetime-local" name="start" />
            </label>
            <label>
              {t("Đóng nhận · trống dùng số ngày", "Closes · defaults to days")}
              <input type="datetime-local" name="until" />
            </label>
            <label>
              {t(
                "Lượt nhận tối đa · 0 không giới hạn",
                "Claim limit · 0 unlimited",
              )}
              <input
                name="cap"
                type="number"
                min="0"
                max="100000"
                defaultValue="0"
              />
            </label>
            <label>
              {t("Đối tượng", "Audience")}
              <select name="audience">
                <option value="">Everyone</option>
                {choices(data)
                  .audiences.filter(([id]) => !["guest", "off"].includes(id))
                  .map(([id, title]) => (
                    <option key={id} value={id}>
                      {title}
                    </option>
                  ))}
              </select>
            </label>
            <button disabled={busy} className="primary">
              {t("Mở đợt", "Start trial")}
            </button>
          </form>
        )}
        {a.trials?.map((g) => (
          <small key={g.id}>
            {g.shell} · {t("Đóng nhận", "Claims close")}{" "}
            {new Date(g.until).toLocaleString(lang)} ·{" "}
            {g.activation
              ? g.days + t(" ngày từ lúc nhận", " days after claim")
              : ""}{" "}
            {g.claimed || 0}/{g.cap || "∞"}
            {g.until > Date.now() && (
              <button
                disabled={busy}
                onClick={() =>
                  core("pauseTrial", { id: g.id, paused: !g.paused })
                }
              >
                {g.paused
                  ? t("Tiếp tục", "Resume")
                  : t("Dừng nhận", "Pause claims")}
              </button>
            )}
          </small>
        ))}
        {can("codes") && (
          <>
            <form className="panel row" onSubmit={form("codes", setCodes)}>
              <h3>
                {t("Mã đổi Shell", "Redeem codes")} · {a.codes.length}
              </h3>
              {selectShell}
              <label>
                {t("Tên lô", "Batch")}
                <input name="name" maxLength={60} />
              </label>
              <label>
                {t("Nguồn", "Source")}
                <input name="source" maxLength={60} />
              </label>
              <label>
                {t("Hạn đổi", "Redeem by")}
                <input name="deadline" type="datetime-local" />
              </label>
              <label>
                {t("Ngày sở hữu · 0 vĩnh viễn", "Ownership days · 0 permanent")}
                <input
                  type="number"
                  name="days"
                  min={0}
                  max={adminLimits.grantDays}
                  defaultValue={0}
                />
              </label>
              <label>
                {t("Số mã", "Code count")}
                <input
                  type="number"
                  required
                  name="count"
                  min="1"
                  max={adminLimits.codeCount}
                  defaultValue="1"
                />
              </label>
              <button disabled={busy} className="primary">
                {t("Tạo mã", "Generate")}
              </button>
            </form>
            {a.batches?.map((b) => (
              <details key={b.id} className="panel">
                <summary>
                  {b.name} · {b.shell} · {b.used}/{b.total}{" "}
                  {t("đã đổi", "used")} ·{" "}
                  {b.disabled || (b.deadline && b.deadline <= Date.now())
                    ? 0
                    : b.total - b.used}{" "}
                  {t("còn dùng được", "available")}{" "}
                  {b.disabled && t("· đã dừng", "· disabled")}
                </summary>
                <p>
                  {b.source} ·{" "}
                  {b.deadline ? new Date(b.deadline).toLocaleString() : "∞"} ·{" "}
                  {b.days || "∞"} {t("ngày sở hữu", "days owned")}
                </p>
                {b.history.map((x, i) => (
                  <p key={i}>
                    {x.user} · {new Date(x.at).toLocaleString()}
                  </p>
                ))}
                {!b.disabled && b.used < b.total && (
                  <button
                    className={css.danger}
                    disabled={busy}
                    onClick={() =>
                      confirm(
                        t(
                          "Vô hiệu hóa mã chưa dùng?",
                          "Disable all unused codes?",
                        ),
                      ) && core("stopBatch", { batch: b.id })
                    }
                  >
                    {t("Dừng mã chưa dùng", "Disable unused codes")} (
                    {b.total - b.used})
                  </button>
                )}
              </details>
            ))}
            {codes.length > 0 && (
              <div className="panel">
                <button
                  onClick={() =>
                    csv(
                      codes.map((x) => [x]),
                      "codes",
                    )
                  }
                >
                  {t("Tải mã CSV", "Download codes CSV")}
                </button>
                <p>
                  {t(
                    "Hãy tải mã trước khi tạo đợt mới hoặc tải lại trang.",
                    "Download these codes before generating more or reloading.",
                  )}
                </p>
                {codes.map((x) => (
                  <p key={x}>{x}</p>
                ))}
              </div>
            )}
          </>
        )}
      </>
    );
  }
  function aiSettings() {
    const features = {
      active: t("Bật AI", "Enable AI"),
      training: t("Huấn luyện", "Training"),
      analysis: t("Phân tích", "Analysis"),
      banter: t("Đối đáp", "Banter"),
    };
    const limits = {
      daily: t("Lượt mỗi người / ngày", "Calls per member per day"),
      monthly: t("Tổng lượt mỗi tháng", "Total calls per month"),
    };
    return (
      <form className="panel stack" onSubmit={form("ai")}>
        <h2>
          {a.ai.connected
            ? t("Đã kết nối", "Connected")
            : t("Ngoại tuyến", "Offline")}
        </h2>

        {Object.entries(features).map(([key, label]) => (
          <label key={key}>
            <input name={key} type="checkbox" defaultChecked={a.ai[key]} />
            {label}
          </label>
        ))}
        <h3>{t("Hạn mức sử dụng", "Usage limits")}</h3>
        <small>
          {t(
            "Đặt một trong hai hạn mức về 0 để dừng gọi AI.",
            "Setting either limit to zero stops AI requests.",
          )}
        </small>
        {Object.entries(limits).map(([key, label]) => (
          <label key={key}>
            {label}
            <input
              name={key}
              type="number"
              required
              min={0}
              max={adminLimits[key]}
              defaultValue={a.ai[key]}
            />
          </label>
        ))}
        {save}
      </form>
    );
  }
  const views = {
    overview,
    members: memberList,
    settings,
    shells: shellTools,
    ai: aiSettings,
    custom: () =>
      active === "waitlist" ? <Tracking key={data.content.wait.campaign} data={data} t={t} /> : null,
    module: () => component(active),
  };
  return (
    <div className={css.console} lang={lang} data-admin={active}>
      <aside className={css.rail}>
        <a className={css.logo} href="#admin">
          <img src="/logo.png" alt="" width="32" height="32" />
          Tofu Hub <small>Admin</small>
        </a>
        <div role="navigation" aria-label={navLabel} className={css.links}>
          {groups.map(({ label, items }) => (
            <div key={label}>
              <strong>{label}</strong>
              {items.map(({ id, label, icon: Icon }) => (
                <button
                  key={id}
                  aria-current={active === id ? "page" : undefined}
                  onClick={() => go("admin", id)}
                >
                  <Icon size={18} />
                  {label}
                </button>
              ))}
            </div>
          ))}
        </div>
        <a className={css.back} href="#town">
          <ArrowLeft size={17} />
          {t("Về Tofu Town", "Back to Tofu Town")}
        </a>
      </aside>
      <div className={css.workspace}>
        <div className={css.bar}>
          <select
            className={css.picker}
            aria-label={navLabel}
            value={active}
            onChange={(e) => go("admin", e.target.value)}
          >
            {groups.map(({ label, items }) => (
              <optgroup key={label} label={label}>
                {items.map(({ id, label }) => (
                  <option key={id} value={id}>
                    {label}
                  </option>
                ))}
              </optgroup>
            ))}
          </select>
          <div className={css.identity}>
            <UserRound size={17} />
            <b>{u.name}</b>
            <small>{u.role}</small>
          </div>
          <button
            aria-label={lang === "vi" ? "English" : "Tiếng Việt"}
            onClick={() => language(lang === "vi" ? "en" : "vi")}
          >
            <Languages size={16} />
            <span className={css.fullLocale}>
              {lang === "vi" ? "English" : "Tiếng Việt"}
            </span>
            <span className={css.shortLocale}>
              {lang === "vi" ? "EN" : "VI"}
            </span>
          </button>
        </div>
        <div className={css.content} aria-busy={busy}>
          <div className="between">
            <div>
              <h1>{current.label}</h1>
              <span className="muted">{current.hint}</span>
            </div>
            {["overview", "waitlist"].includes(active) && can("export") && (
              <button
                disabled={busy}
                onClick={async () => {
                  const rows = await core("export");
                  if (rows)
                    csv(
                      [
                        [
                          "email",
                          "source",
                          "touch",
                          "status",
                          "consent",
                          "signup_source",
                          "campaign",
                          "confirmed_at",
                          "consent_version",
                          "withdrawn_at",
                          "crm_status",
                        ],
                        ...rows,
                      ],
                      "waitlist",
                    );
                }}
              >
                <Download size={16} />
                {t("Xuất danh sách chờ", "Export waitlist")} CSV
              </button>
            )}
          </div>
          <Panels
            key={active}
            {...{ page: active, data, t, core, busy, notify }}
          />
          <Reports page={active} data={data} t={t} />
          {views[current.view]()}
        </div>
      </div>
    </div>
  );
}
