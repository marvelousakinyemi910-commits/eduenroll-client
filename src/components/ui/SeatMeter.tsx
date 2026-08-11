// Signature element: the enrollment "seat meter" reused on every course
// card across the app. Encodes the product's core promise -- you always
// know your real odds of getting a seat before you try to register.
export function SeatMeter({ current, max }: { current: number; max: number }) {
  const pct = max > 0 ? Math.min(100, Math.round((current / max) * 100)) : 0;
  const full = current >= max;
  return (
    <div>
      <div className="flex items-center justify-between text-xs text-gray-500 mb-1">
        <span className={full ? "text-red-600 font-medium" : ""}>
          {current}/{max} seats
        </span>
        <span className="font-mono">{pct}%</span>
      </div>
      <div className="seat-meter">
        <span style={{ width: `${pct}%`, background: full ? "#DC2626" : undefined }} />
      </div>
    </div>
  );
}
