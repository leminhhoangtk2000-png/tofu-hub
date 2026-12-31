import { samples } from "./wheel";
import { useState } from "react";
import type { Catalogue, Program } from "./program";
export function ProgramEditor({
  catalogue,
  program,
  vi,
  locked,
}: {
  catalogue: Catalogue;
  program?: Program;
  vi: boolean;
  locked: boolean;
}) {
  const [mode, set] = useState(program?.type || "standard");
  const [choices, change] = useState(program?.stops || []);
  const labels = vi
    ? [
        "Vé tiêu chuẩn",
        "Tham quan phòng tranh",
        "Xem giải đấu",
        "Săn kho báu",
        "Founder AMA",
        "Focus Friday",
        "Shell Sketch Jam",
        "Bánh xe thử thách",
      ]
    : [
        "Standard ticket",
        "Gallery Walk",
        "Cup Watch Party",
        "Town Treasure Hunt",
        "Founder AMA",
        "Focus Friday",
        "Shell Sketch Jam",
        "Challenge Wheel",
      ];
  const list = mode === "walk" ? catalogue?.art : catalogue?.cups;
  if (locked)
    return (
      <b>
        {
          labels[
            [
              "standard",
              "walk",
              "watch",
              "hunt",
              "ama",
              "focus",
              "jam",
              "wheel",
            ].indexOf(mode)
          ]
        }{" "}
        · {vi ? "Đã khóa lộ trình" : "Route locked"}
      </b>
    );
  return (
    <>
      <label>
        {vi ? "Hoạt động trong Town" : "Town activity"}
        <select
          name="programType"
          value={mode}
          onChange={(e) => {
            set(e.target.value);
            change([]);
          }}
        >
          {[
            "standard",
            "walk",
            "watch",
            "hunt",
            "ama",
            "focus",
            "jam",
            "wheel",
          ].map((v, i) => (
            <option key={v} value={v}>
              {labels[i]}
            </option>
          ))}
        </select>
      </label>
      {mode === "wheel" && (
        <fieldset className="stack">
          <legend>{vi ? "Sáu đề đã duyệt" : "Six approved prompts"}</legend>
          <small>
            {vi
              ? "Mỗi vé một lựa chọn. Host chọn trong các đề dẫn đầu hoặc bỏ qua. Không trao thưởng."
              : "One choice per ticket. The host picks among the leaders or skips. No prizes."}
          </small>
          {samples.map((label, i) => (
            <label key={i}>
              {i + 1}
              <input
                required
                name={"prompt" + i}
                maxLength={48}
                defaultValue={choices[i] || ""}
                placeholder={label}
              />
            </label>
          ))}
        </fieldset>
      )}
      {mode === "hunt" && (
        <p>
          {vi
            ? "Phòng nhiệm vụ → Gallery → Quảng trường · Ba dấu đổi một bưu thiếp."
            : "Quest House → Gallery → Event Plaza · Three stamps for one postcard."}
        </p>
      )}
      {mode === "ama" && (
        <p>
          {vi
            ? "Mỗi vé một thư. Quản trị viên duyệt trước khi lên sân khấu. Chỉ khách đã RSVP đủ điều kiện mới đọc được sổ."
            : "One question per ticket. Managers select questions. Only eligible ticket holders can read the book."}
        </p>
      )}
      {mode === "jam" && (
        <label>
          {vi
            ? "Quest sáng tạo đang phát hành · Shell hoặc Any"
            : "Published creative quest · Shell or Any"}
          <select
            name="quest"
            required
            value={choices[0] || ""}
            onChange={(e) => change([e.target.value])}
          >
            <option value="">{vi ? "Chọn đề bài" : "Choose a brief"}</option>
            {catalogue?.quests?.map((q) => (
              <option key={q.id} value={q.id}>
                {q.name}
              </option>
            ))}
          </select>
          <small>
            {vi
              ? "Lịch Jam phải nằm trong thời gian nhận bài. Quest cần ảnh và bật trưng bày Gallery."
              : "Schedule within the entry window. Choose a quest requiring images and showing approved entries in Gallery."}
          </small>
        </label>
      )}
      {mode === "focus" && (
        <p>
          {vi
            ? "Cả phòng tập trung 25 phút, nghỉ 5 phút. Đồng hồ bắt đầu theo lịch và dừng khi hết giờ sự kiện."
            : "25 minutes of focus, then a 5 minute break. Everyone follows the event clock until the scheduled end."}
        </p>
      )}
      {(mode === "watch" || mode === "walk") && (
        <>
          {Array.from({ length: mode === "walk" ? 5 : 1 }, (_, i) => (
            <label key={i}>
              {mode === "walk"
                ? (vi ? "Tranh " : "Frame ") + (i + 1)
                : vi
                  ? "Giải đấu"
                  : "Cup"}
              <select
                name={mode === "walk" ? "art" + i : "cup"}
                value={choices[i] || ""}
                required
                onChange={(e) => {
                  const next = [...choices];
                  next[i] = e.target.value;
                  change(next);
                }}
              >
                <option value="">
                  {vi ? "Chọn nội dung" : "Choose a stop"}
                </option>
                {list?.map((x) => (
                  <option
                    key={x.id}
                    value={x.id}
                    disabled={choices.includes(x.id) && choices[i] !== x.id}
                  >
                    {x.name}
                  </option>
                ))}
              </select>
            </label>
          ))}
          <small>
            {vi ? "Xem trước lộ trình" : "Route preview"} ·{" "}
            {choices
              .map((id) => list?.find((x) => x.id === id)?.name || "…")
              .join(" → ")}{" "}
            {mode === "walk" &&
              (vi
                ? "· Mỗi tranh chiếm 1/5 thời lượng"
                : "· Five equal time slots")}
          </small>
        </>
      )}
    </>
  );
}
