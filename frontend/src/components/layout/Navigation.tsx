import { useMemo } from "react";
import { useLearning } from "../../context/LearningContext";
import ProgressBar from "../shared/ProgressBar";

export default function Navigation() {
  const { stages, currentStage, language } = useLearning();
  const progress = useMemo(() => {
    const index = stages.findIndex((stage) => stage.id === currentStage);
    if (index < 0 || stages.length === 0) {
      return 0;
    }
    return ((index + 1) / stages.length) * 100;
  }, [stages, currentStage]);

  return (
    <div className="rounded-2xl border border-white/20 bg-white/5 p-4 backdrop-blur">
      <div className="mb-3 flex items-center justify-between">
        <p className="text-sm font-semibold text-white/80">Stage Progress</p>
        <p className="text-xs uppercase tracking-widest text-bright-yellow">{currentStage.replace("_", " ")}</p>
      </div>
      <ProgressBar value={progress} />
      <div className="mt-3 grid gap-2 text-xs md:grid-cols-5">
        {stages.map((stage, index) => {
          const active = stage.id === currentStage;
          return (
            <div
              key={stage.id}
              className={`rounded-lg border px-2 py-2 ${
                active ? "border-neon-pink bg-neon-pink/15 text-white" : "border-white/10 bg-black/10 text-white/60"
              }`}
            >
              <p className="text-[10px] uppercase tracking-widest text-white/50">Step {index + 1}</p>
              <p>{language === "hinglish" ? stage.title_hi : stage.title_en}</p>
            </div>
          );
        })}
      </div>
    </div>
  );
}
