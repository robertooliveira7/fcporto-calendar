type StatCardProps = {
  label: string;
  value: string | number;
  hint?: string;
  tone?: "default" | "win" | "draw" | "loss";
};

const TONE_CLASSES: Record<NonNullable<StatCardProps["tone"]>, string> = {
  default: "text-slate-900",
  win: "text-emerald-600",
  draw: "text-slate-500",
  loss: "text-red-600",
};

export function StatCard({
  label,
  value,
  hint,
  tone = "default",
}: StatCardProps) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5">
      <p className="text-sm text-slate-500">{label}</p>

      <p className={`mt-1 text-3xl font-bold tracking-tight ${TONE_CLASSES[tone]}`}>
        {value}
      </p>

      {hint && <p className="mt-1 text-xs text-slate-400">{hint}</p>}
    </div>
  );
}
