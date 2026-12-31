import { ChevronLeft, ChevronRight } from "lucide-react";
export default function Dial({
  label,
  items,
  value,
  onChange,
}: {
  label: string;
  items: readonly string[];
  value: string;
  onChange: (item: string) => void;
}) {
  const turn = (step: number) =>
    onChange(
      items[(items.indexOf(value) + items.length + step) % items.length],
    );
  return (
    <div className="game-dial" role="group" aria-label={label}>
      <button aria-label={"Previous " + label} onClick={() => turn(-1)}>
        <ChevronLeft size={17} />
      </button>
      <strong aria-live="polite">{value}</strong>
      <button aria-label={"Next " + label} onClick={() => turn(1)}>
        <ChevronRight size={17} />
      </button>
    </div>
  );
}
