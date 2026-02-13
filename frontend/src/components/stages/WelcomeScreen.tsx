import { useState } from "react";
import { createStudent, updateProgress } from "../../api/client";
import { t } from "../../content/copy";
import { useLearning } from "../../context/LearningContext";

export default function WelcomeScreen() {
  const { language, setStudent, setCurrentStage } = useLearning();
  const [name, setName] = useState("Aarav");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function start() {
    setLoading(true);
    setError("");
    try {
      const student = await createStudent(name, language);
      setStudent(student);
      await updateProgress(student.student_id, "before_assessment");
      setCurrentStage("before_assessment");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create student");
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="stage-card p-6">
      <h2 className="font-display text-2xl text-white">{t("setupPrompt", language)}</h2>
      <p className="mt-2 text-sm text-white/75">
        {language === "hinglish"
          ? "Hum Class 6 ke liye Automation vs AI ko stories, questions aur games ke through seekhenge."
          : "You will learn Automation vs AI through stories, guided questions, and games."}
      </p>
      <div className="mt-4 grid gap-2 text-xs text-white/75 md:grid-cols-3">
        <div className="rounded-lg border border-white/15 bg-white/5 p-2">1. Challenge quiz to unlock baseline</div>
        <div className="rounded-lg border border-white/15 bg-white/5 p-2">2. Story + Socratic mentor for understanding</div>
        <div className="rounded-lg border border-white/15 bg-white/5 p-2">3. Rapid-fire game and final score boost</div>
      </div>
      <div className="mt-4 grid gap-3 md:max-w-md">
        <input
          className="rounded-lg border border-white/20 bg-black/20 px-3 py-2 text-white"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder={language === "hinglish" ? "Student naam" : "Student name"}
        />
        <button className="rounded-lg bg-neon-pink px-4 py-2 font-semibold text-white shadow-glow" onClick={start} disabled={loading}>
          {loading ? "..." : t("startLearning", language)}
        </button>
      </div>
      {error ? <p className="mt-3 text-sm text-red-300">{error}</p> : null}
    </section>
  );
}
