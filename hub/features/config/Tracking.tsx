import { useState } from "react";
export function Tracking({ data, t }) {
  const [result, set] = useState("");
  return (
    <form
      className="panel stack"
      onInput={() => set("")}
      onSubmit={(e) => {
        e.preventDefault();
        const form = new FormData(e.currentTarget);
        const url = new URL("/", location.origin);
        for (const [key, val] of form)
          if (key === "path") url.hash = String(val);
          else if (String(val).trim())
            url.searchParams.set(key, String(val).trim());
        set(url.href);
      }}
    >
      <h2>{t("Tạo liên kết theo dõi", "Tracking link builder")}</h2>
      <label>
        {t("Đích đến", "Destination")}
        <select name="path">
          <option value="town">Town</option>
          {data.gallery?.campaigns
            .filter((x) => x.live)
            .map((x) => (
              <option key={x.id} value={"challenges/" + x.id}>
                {x.title}
              </option>
            ))}
          {data.events?.items
            .filter((x) => x.published && !x.cancelled)
            .map((x) => (
              <option key={x.id} value={"events/" + x.id}>
                {x.title}
              </option>
            ))}
        </select>
      </label>
      <div className="grid">
        {["source", "medium", "campaign", "content"].map((k) => (
          <label key={k}>
            utm_{k}
            <input
              name={"utm_" + k}
              required={k === "source"}
              pattern={k === "source" ? ".*\\S.*" : undefined}
              maxLength={40}
              defaultValue={k === "campaign" ? data.content.wait.campaign : ""}
            />
          </label>
        ))}
      </div>
      <button>{t("Tạo liên kết", "Generate link")}</button>
      {result && <output>{result}</output>}
    </form>
  );
}
