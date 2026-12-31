import {Player} from "../studio/Player";
import {Curator} from "./Curator";
import { Template } from "../config/Template";
import { socialHosts } from "../config/schema";
import { useState } from "react";
import { Copy, Plus } from "lucide-react";
import type { Props } from "../contract";
import type { Award } from "./types";
import { phase } from "./types";
import { Check, Evidence, file, date, type Post, type Quest } from "./shared";
import g from "./gallery.module.css";
const localDate = (ms: number) =>
  new Date(ms - new Date(ms).getTimezoneOffset() * 60000)
    .toISOString()
    .slice(0, 16);
const week = 604800000;
const labels = (ctx: Props) => (en: string, vi: string) =>
  ctx.lang === "vi" ? vi : en;
function Builder(props: any) {
  return (
    <Template
      vi={props.ctx.lang === "vi"}
      items={props.q ? [] : props.ctx.data.templates}
    >
      {(template) => <CampaignForm {...props} template={template} />}
    </Template>
  );
}
function CampaignForm({
  template,
  ctx,
  q,
  clone,
  close,
}: {
  template?: any;
  ctx: Props;
  q?: Quest;
  clone?: boolean;
  close: () => void;
}) {
  const existing = q;
  if (template)
    q = {
      ...template,
      id: undefined,
      awards: template.award
        ? [
            {
              name: template.award,
              prize: template.prize,
              method: "admin",
              count: 1,
              winners: [],
            },
          ]
        : [],
      category: template.category || "Any",
    };
  const t = labels(ctx),
    [awards, edit] = useState<Award[]>(q?.awards || []),
    [preview, see] = useState<any>();
  const [times] = useState(() => {
    const now = Date.now();
    return {
      starts: now,
      ends: now + (template ? template.days * 86400000 : week),
      voteFrom: now + (template ? template.days * 86400000 : week),
      voteUntil:
        now +
        (template
          ? (template.days + template.votingDays) * 86400000
          : week * 2),
    };
  });
  const { data, act, busy, notify } = ctx;
  const dateField = (label: string, key: keyof typeof times) => (
    <label>
      {label}
      <input
        type="datetime-local"
        defaultValue={localDate(existing && !clone ? q[key] : times[key])}
        required
        name={key}
      />
    </label>
  );
  const field = (label: string, key: string, initial = false) => (
    <Check name={key} checked={q ? q[key] : initial}>
      {label}
    </Check>
  );
  const update = (i: number, k: string, v: any) =>
    edit(awards.map((a, j) => (j === i ? { ...a, [k]: v } : a)));
  return (
    <form
      className="panel stack"
      onSubmit={async (e) => {
        e.preventDefault();
        const form = new FormData(e.currentTarget);
        const action = (e.nativeEvent as SubmitEvent).submitter?.getAttribute(
          "value",
        );
        const values: any = Object.fromEntries(form);
        values.platforms = form.getAll("platforms");
        for (const key of Object.keys(times))
          values[key] = Date.parse(values[key]);
        if (action === "preview") {
          see(values);
          return;
        }
        const image = await file(form, notify);
        if (image === false) return;
        const result = await act("campaign", {
          ...values,
          id: clone ? undefined : q?.id,
          clone: clone ? q.id : undefined,
          live: action === "publish",
          image,
          awards,
        });
        if (result) {
          close();
          notify(t("Challenge saved", "Đã lưu chiến dịch"));
        }
      }}
    >
      <small>
        {t("Schedule time zone", "Múi giờ lịch")} ·{" "}
        {Intl.DateTimeFormat().resolvedOptions().timeZone}
      </small>
      <div className={"row " + g.spread}>
        <h2>
          {existing && !clone
            ? t("Edit challenge", "Sửa chiến dịch")
            : t("New challenge", "Tạo chiến dịch")}
        </h2>
        <button type="button" onClick={close}>
          {t("Cancel", "Hủy")}
        </button>
      </div>
      <label>
        {t("Title", "Tên chiến dịch")}
        <input required maxLength={100} name="title" defaultValue={q?.title} />
      </label>
      <div className={g.split}>
        <label>
          {t("Previous quest on the map", "Đề trước trên bản đồ")}
          <select name="follows" defaultValue={clone ? "" : q?.follows || ""}>
            <option value="">{t("Start a new trail", "Bắt đầu chuỗi mới")}</option>
            {data.campaigns.filter((item: Quest) => clone || item.id !== q?.id).map((item: Quest) =>
              <option key={item.id} value={item.id}>{item.title}{item.live ? "" : t(" (draft)", " (nháp)")}</option>
            )}
          </select>
        </label>
        <label>
          {t("Approved entries for a stamp", "Số bài được duyệt để ghi dấu")}
          <input type="number" min={1} max={20} required name="stampsNeeded" defaultValue={q?.stampsNeeded ?? 1} />
        </label>
      </div>
      <small>{t("Keep the stamp target within the entry limit. The route is for exploration and stays open to visitors.", "Số bài cần duyệt không vượt giới hạn nộp. Khách vẫn được xem toàn tuyến.")}</small>
      <div className={g.split}>
        <label>
          {t("Type", "Loại")}
          <select name="kind" defaultValue={q?.kind}>
            <option value="creative">{t("Creative", "Sáng tạo")}</option>
            <option value="social">{t("Social", "Mạng xã hội")}</option>
          </select>
        </label>
        <label>
          {t("Category", "Chủ đề")}
          <select name="category" required defaultValue={template?.category&&!data.categories.some(x=>x.id===template.category&&x.active&&x.submit)?"":q?.category}>
            {template?.category&&!data.categories.some(x=>x.id===template.category&&x.active&&x.submit)&&<option value="" disabled>{t("Template category closed · choose another","Danh mục trong mẫu đã đóng · chọn lại")}</option>}
            <option value="Any">{t("Any", "Tất cả")}</option>
            {data.categories
              .filter((x) => (x.active && x.submit) || x.id === existing?.category)
              .map((x) => (
                <option key={x.id} value={x.id}>
                  {x.name}
                </option>
              ))}
          </select>
        </label>
      </div>
      <label>
        {t("Replace cover · up to 5 MB", "Thay ảnh bìa · tối đa 5 MB")}
        <input
          type="file"
          name="image"
          accept="image/jpeg,image/png,image/webp"
        />
      </label>
      <label>
        {t("About", "Giới thiệu")}
        <textarea
          name="about"
          rows={3}
          maxLength={1600}
          required
          defaultValue={q?.about}
        />
      </label>
      <label>
        {t("Rules", "Thể lệ")}
        <textarea
          name="rules"
          rows={3}
          maxLength={2400}
          required
          defaultValue={q?.rules}
        />
      </label>
      <fieldset className="stack">
        <legend>{t("Entry requirements", "Điều kiện tham gia")}</legend>
        <label>
          {t("Entries per member", "Số bài mỗi người")}
          <input
            type="number"
            name="maxEntries"
            min={1}
            max={20}
            required
            defaultValue={q?.maxEntries || 1}
          />
        </label>
        <small>
          {t(
            "Allowed platforms · leave empty for all",
            "Nền tảng chấp nhận · bỏ trống để chọn tất cả",
          )}
        </small>
        <div className="row">
          {Object.keys(socialHosts).map((k) => (
            <label key={k}>
              <input
                type="checkbox"
                value={k}
                name="platforms"
                defaultChecked={q?.platforms?.includes(k)}
              />
              {k}
            </label>
          ))}
        </div>
        <div className={g.split}>
          {field(t("Image required", "Bắt buộc ảnh"), "needsImage", true)}
          {field(
            t("Social URL required", "Bắt buộc link bài đăng"),
            "needsUrl",
          )}
          {field(t("Story required", "Bắt buộc mô tả"), "needsCaption")}
          {field(
            t("Discord server membership", "Yêu cầu thành viên Discord"),
            "discord",
          )}
          {field(
            t("Show in Gallery", "Hiện trên Gallery"),
            "showGallery",
            true,
          )}
        </div>
        <small>
          {t(
            "Require an image or URL. Entry and voting rules lock after the first submission.",
            "Cần ảnh hoặc link. Điều kiện tham gia và bỏ phiếu khóa sau bài gửi đầu tiên.",
          )}
        </small>
      </fieldset>
      <fieldset className="stack">
        <legend>
          {t("Timeline", "Lịch")} ·{" "}
          {Intl.DateTimeFormat().resolvedOptions().timeZone}
        </legend>
        <div className={g.split}>
          {dateField(t("Entries start", "Bắt đầu nhận bài"), "starts")}
          {dateField(t("Entries end", "Đóng nhận bài"), "ends")}
          {dateField(t("Voting starts", "Mở bình chọn"), "voteFrom")}
          {dateField(t("Voting ends", "Đóng bình chọn"), "voteUntil")}
        </div>
        <small>
          {t(
            "Voting can overlap submissions. Close voting at or after the submission deadline.",
            "Có thể bình chọn khi còn nhận bài. Đóng bình chọn cùng lúc hoặc sau hạn nhận bài.",
          )}
        </small>
      </fieldset>
      <fieldset className="stack">
        <legend>{t("Voting", "Bình chọn")}</legend>
        <div className={g.split}>
          <label>
            {t("Voting mode", "Cơ chế")}
            <select name="mode" defaultValue={q?.mode || "multiple"}>
              <option value="off">{t("Disabled", "Tắt")}</option>
              <option value="single">{t("One vote", "Một phiếu")}</option>
              <option value="multiple">
                {t("Limited votes", "Giới hạn phiếu")}
              </option>
              <option value="unlimited">
                {t("Unlimited entries", "Không giới hạn bài")}
              </option>
              <option value="daily">
                {t("Daily votes", "Phiếu mỗi ngày")}
              </option>
            </select>
          </label>
          <label>
            {t("Votes per member (limited or daily)", "Hạn mức mỗi người")}
            <input
              type="number"
              name="limit"
              min={1}
              max={500}
              defaultValue={q?.limit || 3}
            />
          </label>
          <label>
            {t("Daily reset hour (UTC)", "Giờ đặt lại (UTC)")}
            <input
              type="number"
              name="resetHour"
              min={0}
              max={23}
              defaultValue={q?.resetHour || 0}
            />
          </label>
          <label>
            {t("Vote counts", "Hiển thị tổng phiếu")}
            <select name="visibility" defaultValue={q?.visibility || "end"}>
              <option value="public">{t("Public", "Công khai")}</option>
              <option value="end">{t("After voting", "Khi kết thúc")}</option>
              <option value="admin">{t("Admins only", "Chỉ quản trị")}</option>
            </select>
          </label>
          {field(t("Allow self-votes", "Cho tự bình chọn"), "voteSelf")}
          {field(
            t("Allow changing votes", "Cho đổi phiếu"),
            "voteChange",
            true,
          )}
          {field(
            t("Sort by votes when public", "Xếp hạng theo số phiếu công khai"),
            "leaderboard",
            true,
          )}
        </div>
      </fieldset>
      <fieldset className="stack">
        <legend>{t("Awards", "Giải thưởng")}</legend>
        {awards.map((a, i) => (
          <div key={i} className={"stack " + g.list}>
            <div className={g.split}>
              <label>
                {t("Award", "Tên giải")}
                <input
                  value={a.name}
                  required
                  maxLength={80}
                  onChange={(e) => update(i, "name", e.target.value)}
                />
              </label>
              <label>
                {t("Prize", "Phần thưởng")}
                <input
                  value={a.prize}
                  required
                  maxLength={140}
                  onChange={(e) => update(i, "prize", e.target.value)}
                />
              </label>
              <label>
                {t("Winners", "Số người thắng")}
                <input
                  type="number"
                  required
                  min={1}
                  max={100}
                  value={a.count}
                  onChange={(e) => update(i, "count", e.target.value)}
                />
              </label>
              <label>
                {t("Selection", "Cách chọn")}
                <select
                  value={a.method}
                  onChange={(e) => update(i, "method", e.target.value)}
                >
                  <option value="admin">
                    {t("Team selection", "Ban tổ chức")}
                  </option>
                  <option value="votes">
                    {t("Community votes", "Cộng đồng")}
                  </option>
                </select>
              </label>
            </div>
            <button
              type="button"
              onClick={() => edit(awards.filter((_, j) => i !== j))}
            >
              {t("Remove", "Xóa")}
            </button>
          </div>
        ))}
        <button
          type="button"
          onClick={() =>
            edit([
              ...awards,
              { name: "", prize: "", method: "admin", count: 1, winners: [] },
            ])
          }
        >
          <Plus size={16} />
          {t("Add award", "Thêm giải")}
        </button>
      </fieldset>
      {preview && (
        <div className={"stack " + g.notice}>
          <small>{t("Content preview", "Xem trước nội dung")}</small>
          <h2>{preview.title}</h2>
          <p>{preview.about}</p>
          <p>{preview.rules}</p>
          <small>
            {date(preview.starts)} — {date(preview.ends)}
          </small>
          {awards.map((a, i) => (
            <div key={i}>
              {a.name} × {a.count} · {a.prize}
            </div>
          ))}
        </div>
      )}
      <div className="row">
        <button value="preview">{t("Preview", "Xem trước")}</button>
        {(!q?.live || clone) && (
          <button value="draft" disabled={busy}>
            {t("Save draft", "Lưu nháp")}
          </button>
        )}
        {data.manage && (
          <button value="publish" className="primary" disabled={busy}>
            {q?.live && !clone
              ? t("Save changes", "Lưu thay đổi")
              : t("Publish", "Xuất bản")}
          </button>
        )}
      </div>
    </form>
  );
}
function AwardPanel({ ctx, q }: { ctx: Props; q: Quest }) {
  const t = labels(ctx);
  const entries: Post[] = ctx.data.entries
    .filter((p: Post) => p.campaign === q.id && p.status === "published")
    .sort((a: Post, b: Post) => b.votes - a.votes);
  return (
    <details className={g.list}>
      <summary>{t("Votes and results", "Phiếu và kết quả")}</summary>
      {entries.map((p) => (
        <details className={g.list} key={p.id}>
          <summary>
            {p.title} · {p.votes} {t("votes", "phiếu")}
          </summary>
          {ctx.data.votes
            .filter((v) => v.entry === p.id)
            .map((v) => (
              <div className={"row " + g.list} key={v.id}>
                <small>
                  {date(v.at)} · {v.voter}
                </small>
                {v.invalid ? (
                  <span>
                    {t("Removed", "Đã loại")} · {v.invalid}
                  </span>
                ) : (
                  !q.resultsAt && (
                    <button
                      onClick={() => {
                        const reason = window.prompt(
                          t(
                            "Reason to invalidate this vote",
                            "Lý do loại phiếu",
                          ),
                        );
                        if (reason)
                          ctx.act("invalidate", {
                            id: p.id,
                            vote: v.id,
                            reason,
                          });
                      }}
                    >
                      {t("Invalidate", "Loại phiếu")}
                    </button>
                  )
                )}
              </div>
            ))}
        </details>
      ))}
      {phase(q) === "Under review" && q.awards.length > 0 && (
        <form
          className="stack"
          onSubmit={async (e) => {
            e.preventDefault();
            const f = new FormData(e.currentTarget);
            const winners = q.awards.map((a, i) => f.getAll("winner" + i));
            if (
              confirm(
                t(
                  "Publish final winners? This locks the results.",
                  "Công bố và khóa kết quả?",
                ),
              ) &&
              (await ctx.act("awards", { id: q.id, winners }))
            )
              ctx.notify(t("Results published", "Đã công bố"));
          }}
        >
          {q.awards.map((a, i) => (
            <fieldset key={i} className="stack">
              <legend>
                {a.name} · {a.count} ·{" "}
                {a.method === "votes"
                  ? t("Top votes", "Theo phiếu")
                  : t("Team selection", "Ban tổ chức")}
              </legend>
              {entries.map((p) => (
                <label key={p.id} className={g.check}>
                  <input type="checkbox" name={"winner" + i} value={p.id} />
                  {p.title} · @{p.name} ({p.votes})
                </label>
              ))}
            </fieldset>
          ))}
          <button className="primary" disabled={ctx.busy}>
            {t("Confirm and publish winners", "Xác nhận và công bố")}
          </button>
        </form>
      )}
      {q.resultsAt &&
        q.awards.map((a, i) => (
          <p key={i}>
            {a.name} ·{" "}
            {a.winners
              .map((id) => entries.find((p) => p.id === id)?.title)
              .join(", ")}
          </p>
        ))}
    </details>
  );
}
function Review({ p, ctx }: { p: Post; ctx: Props }) {
  const t = labels(ctx);
  const [note, set] = useState("");
  async function review(status: string, featured = false) {
    if (await ctx.act("review", { id: p.id, status, note, featured })) {
      set("");
      ctx.notify(t("Review saved", "Đã lưu kết quả duyệt"));
    }
  }
  return (
    <div className={"panel " + g.review}>
      <div className="stack">
        <Evidence p={p} />
        {p.studio&&<><strong>Tofu Studio · {p.studio.kind}</strong><Player key={p.id} score={p.studio} compact/></>}
      </div>
      <div className="stack">
        <small>
          {ctx.data.campaigns.find((x) => x.id === p.campaign)?.title ||
            "Gallery"}{" "}
          · @{p.name} · {date(p.created)} · {p.status}
        </small>
        <h3>{p.title}</h3>
        <p>{p.caption}</p>
        {p.reports?.map((reason, i) => (
          <div key={i} className={g.notice}>
            {t("Report", "Báo cáo")} · {reason}
          </div>
        ))}
        {p.note && <p>{p.note}</p>}
        <label>
          {t(
            "Feedback (required to reject or return)",
            "Phản hồi (bắt buộc khi trả bài)",
          )}
          <input
            value={note}
            maxLength={400}
            onChange={(e) => set(e.target.value)}
          />
        </label>
        <div className="row">
          <button
            className="primary"
            disabled={ctx.busy}
            onClick={() => review("published")}
          >
            {t("Approve", "Duyệt")}
          </button>
          <button
            disabled={ctx.busy}
            onClick={() => review("published", !p.featured)}
          >
            {p.featured
              ? t("Unfeature", "Bỏ nổi bật")
              : t("Feature", "Đặt nổi bật")}
          </button>
          <button disabled={ctx.busy} onClick={() => review("changes")}>
            {t("Request changes", "Yêu cầu sửa")}
          </button>
          <button disabled={ctx.busy} onClick={() => review("rejected")}>
            {t("Reject", "Từ chối")}
          </button>
        </div>
      </div>
    </div>
  );
}
export default function Admin(ctx: Props) {
  const { data } = ctx,
    t = labels(ctx);
  const [target, edit] = useState<{ q?: Quest; clone?: boolean }>();
  const [filter, change] = useState("pending");
  if (target)
    return <Builder ctx={ctx} {...target} close={() => edit(undefined)} />;
  const entries: Post[] = data.entries.filter(
    (p: Post) =>
      filter === "all" ||
      (filter === "reports" && p.reports?.length) ||
      p.status === filter,
  );
  return (
    <div className="stack">
      {data.manage && <Curator ctx={ctx}/>}
      <div className={"row " + g.spread}>
        <h2>{t("Challenges", "Chiến dịch")}</h2>
        {data.draft && (
          <button className="primary" onClick={() => edit({})}>
            <Plus size={16} />
            {t("Create challenge", "Tạo chiến dịch")}
          </button>
        )}
      </div>
      {data.campaigns.map((q: Quest) => (
        <div className="panel stack" key={q.id}>
          <div className={"row " + g.spread}>
            <div>
              <h3>{q.title}</h3>
              <small>
                {phase(q)} · {date(q.starts)} — {date(q.ends)}
              </small>
            </div>
            <div className="row">
              {q.live && (
                <button onClick={() => ctx.go("challenges", q.id)}>
                  {t("Open", "Xem")}
                </button>
              )}
              {!q.resultsAt && (data.manage || (data.draft && !q.live)) && (
                <button onClick={() => edit({ q })}>{t("Edit", "Sửa")}</button>
              )}
              {data.draft && (
                <button onClick={() => edit({ q, clone: true })}>
                  <Copy size={14} />
                  {t("Duplicate", "Nhân bản")}
                </button>
              )}
            </div>
          </div>
          {data.manage && q.live && <AwardPanel ctx={ctx} q={q} />}
        </div>
      ))}
      {data.moderate && (
        <>
          <div className={"row " + g.spread}>
            <h2>{t("Moderation", "Duyệt bài")}</h2>
            <select
              className={g.filter}
              value={filter}
              onChange={(e) => change(e.target.value)}
            >
              <option value="pending">
                {t("Pending", "Chờ duyệt")} ({data.stats?.pending})
              </option>
              <option value="reports">
                {t("Reports", "Báo cáo")} ({data.stats?.flags})
              </option>
              <option value="changes">
                {t("Changes requested", "Cần sửa")}
              </option>
              <option value="rejected">{t("Rejected", "Đã từ chối")}</option>
              <option value="published">{t("Published", "Đã duyệt")}</option>
              <option value="all">{t("All", "Tất cả")}</option>
            </select>
          </div>
          {!entries.length && (
            <div className="panel">
              {t("Queue clear.", "Không còn bài nào.")}
            </div>
          )}
          {entries.map((p) => (
            <Review key={p.id} p={p} ctx={ctx} />
          ))}
        </>
      )}
    </div>
  );
}
