import { DIMENSION_LABELS, type Dimensions } from "@/lib/interview";

export function scoreTone(score: number) {
  if (score >= 80) return { text: "text-emerald-400", bar: "bg-emerald-400" };
  if (score >= 60) return { text: "text-accent", bar: "bg-accent" };
  return { text: "text-rose-400", bar: "bg-rose-400" };
}

/** 面試評估報告卡：總分 + 三個面向的分數條與評語 */
export default function ReportCard({
  overallScore,
  dimensions,
  className = "",
}: {
  overallScore: number;
  dimensions: Dimensions;
  className?: string;
}) {
  const tone = scoreTone(overallScore);

  return (
    <div
      className={`rounded-2xl border border-line bg-panel/90 p-6 shadow-2xl shadow-black/40 sm:p-7 ${className}`}
    >
      <div className="flex items-start justify-between gap-4">
        <div>
          <div className="text-[11px] font-semibold uppercase tracking-[0.25em] text-stone-500">
            Interview Report
          </div>
          <h3 className="mt-1 font-serif text-xl font-bold text-stone-100">面試評估報告</h3>
        </div>
        <div className="text-right">
          <div className={`font-serif text-5xl font-black leading-none ${tone.text}`}>
            {overallScore}
          </div>
          <div className="mt-1.5 text-xs text-stone-500">總分 / 100</div>
        </div>
      </div>

      <div className="mt-7 flex flex-col gap-6">
        {(Object.keys(DIMENSION_LABELS) as (keyof Dimensions)[]).map((key) => {
          const d = dimensions[key];
          const t = scoreTone(d.score);
          return (
            <div key={key}>
              <div className="flex items-center justify-between">
                <span className="font-medium text-stone-100">{DIMENSION_LABELS[key]}</span>
                <span className={`font-mono text-sm font-semibold ${t.text}`}>{d.score}</span>
              </div>
              <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                <div
                  className="h-full rounded-full bg-stone-100 transition-[width] duration-700"
                  style={{ width: `${d.score}%` }}
                />
              </div>
              <p className="mt-2.5 text-sm leading-relaxed text-stone-400">{d.comment}</p>
            </div>
          );
        })}
      </div>
    </div>
  );
}
