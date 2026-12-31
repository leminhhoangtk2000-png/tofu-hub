import { useState } from "react";
export function Copy({ value, label }: { value: string; label: string }) {
  const [fallback, set] = useState(""),
    [done, copied] = useState(false);
  return (
    <>
      <button
        type="button"
        onClick={async () => {
          const link = location.origin + location.pathname + "#arena/" + value;
          try {
            await navigator.clipboard.writeText(link);
            copied(true);
            setTimeout(() => copied(false), 2000);
          } catch {
            set(link);
          }
        }}
      >
        {done ? "Copied!" : label}
      </button>
      {fallback && (
        <input
          aria-label="Link"
          readOnly
          onFocus={(e) => e.target.select()}
          value={fallback}
        />
      )}
    </>
  );
}
