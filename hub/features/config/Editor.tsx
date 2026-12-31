import { useState } from "react";
import { gates, sections, defaults, type Field } from "./schema";
import { enabled } from "../shared";
import { choices, resolveContent } from "./content";
import css from "./editor.module.css";
export const localInput = (v: number) =>
  v
    ? new Date(v - new Date(v).getTimezoneOffset() * 60000)
        .toISOString()
        .slice(0, 16)
    : "";
function Editor({ section, data, t, core, notify, busy }: any) {
  const def = sections[section],
    state = data.admin.editor[section];
  const [value, change] = useState(() => state.draft ?? state.live);
  const [preview, show] = useState(false),
    [role, as] = useState("guest"),
    [when, setWhen] = useState(0);
  const [base] = useState(state.version);
  const lists = choices(data);
  const label = (v) => t(...v);
  function field(key: string, f: Field, row: any, set: any) {
    const v = row[key] ?? f.initial;
    const props = {
      "aria-label": label(f.label),
      required: f.required,
      value: v,
      onChange: (e) => set({ ...row, [key]: e.target.value }),
    };
    const options = f.choices?.map((x) => [x, x]) || lists[f.source] || [];
    const Container = f.type === "multi" ? "div" : "label";
    return (
      <Container key={key}>
        {f.type === "checkbox" ? (
          <>
            <input
              type="checkbox"
              checked={v}
              onChange={(e) => set({ ...row, [key]: e.target.checked })}
            />
            {label(f.label)}
          </>
        ) : (
          <>
            {label(f.label)}
            {f.type === "multi" ? (
              <div className={css.options}>
                {options.map(([id, title]) => (
                  <label key={id}>
                    <input
                      type="checkbox"
                      checked={v.includes(id)}
                      onChange={(e) =>
                        set({
                          ...row,
                          [key]: e.target.checked
                            ? [...v, id]
                            : v.filter((x) => x !== id),
                        })
                      }
                    />
                    {title}
                  </label>
                ))}
              </div>
            ) : f.type === "ref" || f.type === "select" ? (
              <select {...props}>
                {f.type === "ref" && (
                  <option value="">
                    {f.source === "audiences"
                      ? t("Mọi người", "Everyone")
                      : f.source === "destinations"
                        ? t("Không có nút", "No button")
                        : t("Tự động", "Automatic")}
                  </option>
                )}
                {v && !options.some(([id]) => id === v) && (
                  <option value={v}>
                    {t("Đích không còn khả dụng", "Unavailable")}
                  </option>
                )}
                {options.map(([id, title]) => (
                  <option key={id} value={id}>
                    {title}
                  </option>
                ))}
              </select>
            ) : f.type === "date" ? (
              <input
                type="datetime-local"
                {...props}
                value={localInput(v)}
                onChange={(e) =>
                  set({
                    ...row,
                    [key]: e.target.value
                      ? new Date(e.target.value).getTime()
                      : 0,
                  })
                }
              />
            ) : f.type === "number" ? (
              <input
                type="number"
                {...props}
                required
                min={f.min}
                max={f.max}
                onChange={(e) =>
                  set({
                    ...row,
                    [key]: e.target.value === "" ? "" : Number(e.target.value),
                  })
                }
              />
            ) : f.type === "textarea" ? (
              <textarea {...props} maxLength={f.max} />
            ) : (
              <input
                {...props}
                type={f.type === "invite" ? "url" : f.type}
                maxLength={f.max}
              />
            )}
          </>
        )}
      </Container>
    );
  }
  function fields(row, set) {
    return (
      <div className={css.fields}>
        {Object.entries(def.fields).map(([key, f]) => field(key, f, row, set))}
      </div>
    );
  }
  function move(from, to) {
    if (from < 0 || from === to || to < 0 || to >= value.length) return;
    const next = value.slice();
    next.splice(to, 0, ...next.splice(from, 1));
    change(next);
  }
  async function save(action, restore?) {
    if (
      action === "restore" &&
      !confirm(
        t(
          "Khôi phục phiên bản này và thay thế bản nháp?",
          "Restore this version and replace the draft?",
        ),
      )
    )
      return;
    if (
      await core("configure", {
        key: section,
        version: base,
        action,
        value,
        restore,
      })
    )
      notify(t("Đã lưu cấu hình", "Configuration saved"));
  }
  const cfg: Record<string, any> = {
    ...Object.fromEntries(
      Object.entries<any>(data.admin.editor).map(([key, v]) => [key, v.live]),
    ),
    [section]: value,
  };
  const me =
    role === "guest"
      ? null
      : role.startsWith("user/")
        ? data.admin.users?.find((x) => x.id === role.slice(5))
        : {
            role: role === "staff" ? "admin" : "member",
            pioneer: role === "pioneer",
          };
  const flags = Object.fromEntries(
    Object.entries<string>(data.admin.flags).map(([k, v]) => [
      k,
      enabled(v, me),
    ]),
  );
  cfg.gates = gates(cfg, me, flags);
  const sample = resolveContent(
    cfg,
    {
      ...data,
      me,
      flags,
      store: data.admin.savedStore ?? data.store,
      invite: process.env.NEXT_PUBLIC_DISCORD_INVITE || "Discord",
      gallery: flags.gallery ? data.gallery : null,
      events: flags.events ? data.events : null,
      arena: flags.arena ? data.arena : null,
    },
    when || Date.now(),
  );
  return (
    <form
      className="stack"
      data-config={section}
      onSubmit={(e) => {
        e.preventDefault();
        save("publish");
      }}
    >
      <small>
        {state.draft
          ? t("Đang sửa bản nháp", "Editing a draft")
          : t("Phiên bản", "Version") + " " + base}{" "}
        · {Intl.DateTimeFormat().resolvedOptions().timeZone}
      </small>
      {section === "categories" && (
        <small>
          {t(
            "Bỏ chọn Đang dùng để lưu trữ danh mục đã tạo.",
            "Uncheck Active to archive an existing category.",
          )}
        </small>
      )}
      {def.help && <p>{label(def.help)}</p>}
      {def.list ? (
        <>
          {value.map((row, i) => (
            <div
              className="panel stack"
              key={row.id}
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                move(
                  value.findIndex(
                    (x) => x.id === e.dataTransfer.getData("text/plain"),
                  ),
                  i,
                );
              }}
            >
              <div className="between">
                <b
                  draggable
                  onDragStart={(e) =>
                    e.dataTransfer.setData("text/plain", row.id)
                  }
                >
                  ☰ {i + 1} ·{" "}
                  {row.name ||
                    row.title ||
                    lists.art.find((x) => x[0] === row.art)?.[1] ||
                    t("Mục mới", "New item")}
                </b>
                <div className="row">
                  <button
                    type="button"
                    disabled={!i}
                    onClick={() => move(i, i - 1)}
                  >
                    ↑
                  </button>
                  <button
                    type="button"
                    disabled={i === value.length - 1}
                    onClick={() => move(i, i + 1)}
                  >
                    ↓
                  </button>
                  {!def.seed?.some((x) => x.id === row.id) &&
                    !(
                      section === "categories" &&
                      state.live.some((x) => x.id === row.id)
                    ) && (
                      <button
                        type="button"
                        onClick={() =>
                          change(value.filter((x) => x.id !== row.id))
                        }
                      >
                        {t("Bỏ", "Remove")}
                      </button>
                    )}
                </div>
              </div>
              {fields(row, (r) =>
                change(value.map((x) => (x.id === row.id ? r : x))),
              )}
            </div>
          ))}
          {value.length < def.list && (
            <button
              type="button"
              onClick={() =>
                change([
                  ...value,
                  {
                    ...Object.fromEntries(
                      Object.entries(def.fields).map(([k, f]) => [
                        k,
                        f.initial,
                      ]),
                    ),
                    id: crypto.randomUUID(),
                  },
                ])
              }
            >
              + {t("Thêm", "Add")}
            </button>
          )}
        </>
      ) : (
        fields(value, change)
      )}
      <div className="row">
        <button disabled={busy} type="button" onClick={() => save("draft")}>
          {t("Lưu nháp", "Save draft")}
        </button>
        <button type="button" onClick={() => show(!preview)}>
          {t("Xem trước", "Preview")}
        </button>
        <button disabled={busy} className="primary">
          {t("Áp dụng", "Publish")}
        </button>
        {state.draft && (
          <button type="button" onClick={() => save("discard")}>
            {t("Hủy nháp", "Discard draft")}
          </button>
        )}
        <button
          type="button"
          onClick={() => {
            const initial = defaults(section);
            change(
              section === "categories" && Array.isArray(initial)
                ? [
                    ...initial,
                    ...state.live
                      .filter((x) => !initial.some((y) => y.id === x.id))
                      .map((x) => ({ ...x, active: false })),
                  ]
                : initial,
            );
          }}
        >
          {t("Điền mặc định", "Load defaults")}
        </button>
      </div>
      {preview && (
        <div className="panel stack">
          <div className="row">
            <select
              aria-label="Preview as"
              value={role}
              onChange={(e) => as(e.target.value)}
            >
              {cfg.groups &&
                data.admin.users
                  ?.filter((x) => !x.blocked)
                  .map((x) => (
                    <option key={x.id} value={"user/" + x.id}>
                      {x.name}
                    </option>
                  ))}
              {["guest", "member", "pioneer", "staff"].map((x) => (
                <option key={x}>{x}</option>
              ))}
            </select>
            <input
              aria-label="Preview time"
              type="datetime-local"
              value={localInput(when)}
              onChange={(e) => setWhen(Date.parse(e.target.value) || 0)}
            />
          </div>
          {section === "groups" ? (
            value.map((x) => (
              <p key={x.id}>
                {x.name} · {x.people.length} {t("thành viên", "members")}
              </p>
            ))
          ) : ["news", "pins", "exhibitions"].includes(section) ? (
            <>
              <h3>
                {sample.news?.title ||
                  data.banner ||
                  sample.featured?.title ||
                  "Meet your little desk companion"}
              </h3>
              <p>{sample.news?.description}</p>
              {sample.news?.href && (
                <b>
                  {sample.news.button} → {sample.news.href}
                </b>
              )}
              <p>
                {[
                  sample.featured?.title,
                  sample.event?.title,
                  sample.match?.pair.map((x) => x.name).join(" vs "),
                ]
                  .filter(Boolean)
                  .join(" · ")}
              </p>
              {["pictures", "showcase"].map((k) => (
                <div key={k}>
                  <b>{k === "pictures" ? "Gallery" : "Town news"}</b>
                  <div className="row">
                    {sample[k].map((x) => (
                      <img key={x.id} src={x.image} alt={x.title} width={64} />
                    ))}
                  </div>
                </div>
              ))}
            </>
          ) : section === "gates" ? (
            <div className="stack">
              {Object.entries(def.fields).map(([key, f]) => (
                <div key={key}>
                  {label(f.label)} ·{" "}
                  {cfg.gates[key] ? t("Mở", "Open") : t("Đóng", "Closed")}
                </div>
              ))}
            </div>
          ) : section === "wait" ? (
            <>
              <h3>{value.title}</h3>
              <p>{value.intro}</p>
              {!flags.waitlist || !cfg.gates.registration ? (
                <p>
                  {t(
                    "Đã đóng đăng ký cho đối tượng này.",
                    "Registration is closed for this audience.",
                  )}
                </p>
              ) : (
                <button type="button" disabled>
                  {value.button}
                </button>
              )}
              <p>
                {label(def.fields.pending.label)} · {value.pending}
              </p>
              <p>
                {label(def.fields.success.label)} · {value.success}
              </p>
              <small>
                {["town", "profile", "after"]
                  .filter((k) => value[k])
                  .map((k) => label(def.fields[k].label))
                  .join(" · ") ||
                  t("Không có vị trí hiển thị", "No placements enabled")}
              </small>
            </>
          ) : (
            (def.list ? value : [value]).map((row, i) => (
              <div key={i}>
                {Object.entries(def.fields).map(([k, f]) => (
                  <div key={k}>
                    {label(f.label)} ·{" "}
                    <b>
                      {f.type === "date" && row[k]
                        ? new Date(row[k]).toLocaleString()
                        : String(row[k] ?? "—")}
                    </b>
                  </div>
                ))}
              </div>
            ))
          )}
        </div>
      )}
      {state.history.length > 0 && (
        <details>
          <summary>{t("Lịch sử và khôi phục", "Version history")}</summary>
          {state.history.map((h) => (
            <div key={h.version} className="between">
              <span>
                v{h.version} · {new Date(h.at).toLocaleString()} ·{" "}
                {data.admin.users?.find((u) => u.id === h.by)?.name || "—"}
              </span>
              <button
                type="button"
                disabled={busy}
                onClick={() => save("restore", h.version)}
              >
                {t("Khôi phục", "Restore")}
              </button>
            </div>
          ))}
        </details>
      )}
    </form>
  );
}
export function Panels(props: any) {
  const { page, data, t } = props;
  const [open, set] = useState("");
  const keys = Object.keys(data.admin.editor || {}).filter(
    (k) => sections[k]?.page === page,
  );
  if (!keys.length) return null;
  return (
    <section className="panel stack">
      <h2>{t("Tùy chỉnh", "Customize")}</h2>
      <div className="row">
        {keys.map((key) => (
          <button
            key={key}
            aria-expanded={open === key}
            className={open === key ? "primary" : ""}
            onClick={() => set(open === key ? "" : key)}
          >
            {t(...sections[key].title)}
            {data.admin.editor[key].draft ? " •" : ""}
          </button>
        ))}
      </div>
      {keys.includes(open) && (
        <Editor
          {...props}
          key={open + ":" + data.admin.editor[open].version}
          section={open}
        />
      )}
    </section>
  );
}
