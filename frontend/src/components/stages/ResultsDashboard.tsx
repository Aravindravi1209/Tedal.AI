import { t } from "../../content/copy";
import { useLearning } from "../../context/LearningContext";

export default function ResultsDashboard() {
  const { language, comparison } = useLearning();
  if (!comparison) {
    return null;
  }
  return (
    <section className="rounded-2xl border border-white/20 bg-desi-panel p-6">
      <h2 className="font-display text-2xl text-white">{t("resultsTitle", language)}</h2>
      <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-white/10">
        <div className="h-full rounded-full bg-gradient-to-r from-neon-pink via-electric-blue to-bright-yellow" style={{ width: `${Math.max(10, comparison.after_score)}%` }} />
      </div>
      <div className="mt-4 grid gap-3 md:grid-cols-3">
        <StatCard label="Before Score" value={`${comparison.before_score}%`} />
        <StatCard label="After Score" value={`${comparison.after_score}%`} />
        <StatCard label="Improvement" value={`${comparison.improvement}%`} />
      </div>
      <div className="mt-4 grid gap-3 md:grid-cols-2">
        <StatCard label="Inquiry Rate" value={comparison.inquiry_rate.toString()} />
        <StatCard label="Engagement" value={comparison.engagement_score.toString()} />
      </div>
      <p className="mt-4 text-sm text-white/85">{language === "hinglish" ? comparison.summary_hi : comparison.summary_en}</p>
      <p className="mt-2 text-xs text-white/60">
        {language === "hinglish"
          ? "Outcome: agar improvement low ho to Socratic stage dobara attempt karo."
          : "Outcome: if improvement is low, repeat the Socratic stage with new examples."}
      </p>
    </section>
  );
}

function StatCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border border-electric-blue/35 bg-black/20 p-3">
      <p className="text-xs uppercase tracking-widest text-white/65">{label}</p>
      <p className="mt-1 text-2xl font-semibold text-bright-yellow">{value}</p>
    </div>
  );
}
