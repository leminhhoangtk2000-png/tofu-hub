import { useState } from "react";
export function Template({ items = [], vi, children }: any) {
  const [id, set] = useState(() => items.find((x) => x.isDefault)?.id || "");
  return (
    <>
      {items.length > 0 && (
        <label>
          {vi
            ? "Điền từ mẫu · thay nội dung đang nhập"
            : "Load template · replaces current inputs"}
          <select
            aria-label="Template"
            value={id}
            onChange={(e) => set(e.target.value)}
          >
            <option value="">{vi ? "Không dùng mẫu" : "No template"}</option>
            {items.map((x) => (
              <option key={x.id} value={x.id}>
                {x.name}
              </option>
            ))}
          </select>
        </label>
      )}
      <div className="stack" key={id}>
        {children(items.find((x) => x.id === id))}
      </div>
    </>
  );
}
