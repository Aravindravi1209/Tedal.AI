import { useEffect, useMemo, useState } from "react";
import { submitGame, updateProgress } from "../../api/client";
import { t } from "../../content/copy";
import { useLearning } from "../../context/LearningContext";
import FeedbackModal from "../shared/FeedbackModal";

type Challenge = {
  id: string;
  textEn: string;
  textHi: string;
  answer: "AI" | "Automation";
  clueEn: string;
  clueHi: string;
};

const CHALLENGES: Challenge[] = [
  {
    id: "c1",
    textEn: "School gate opens when RFID card rule is valid.",
    textHi: "School gate tab khulta hai jab RFID card rule valid ho.",
    answer: "Automation",
    clueEn: "No learning, fixed condition check.",
    clueHi: "Learning nahi, fixed condition check hai."
  },
  {
    id: "c2",
    textEn: "Bus delay predictor improves every week from route data.",
    textHi: "Bus delay predictor route data se har week improve hota hai.",
    answer: "AI",
    clueEn: "Improvement from data patterns indicates AI.",
    clueHi: "Data patterns se improvement AI indicate karta hai."
  },
  {
    id: "c3",
    textEn: "Irrigation pump runs daily at 6 AM exactly.",
    textHi: "Irrigation pump daily 6 AM pe exactly chalta hai.",
    answer: "Automation",
    clueEn: "Static schedule with no adaptation.",
    clueHi: "Static schedule hai, adaptation nahi."
  },
  {
    id: "c4",
    textEn: "Fraud monitor flags unusual transactions based on new behavior trends.",
    textHi: "Fraud monitor naye behavior trends par unusual transactions flag karta hai.",
    answer: "AI",
    clueEn: "Learns evolving patterns from data.",
    clueHi: "Data se evolving patterns seekhta hai."
  }
];

const SENSOR_OPTIONS = ["camera", "microphone", "temperature_sensor", "vehicle_counter", "gps_feed", "timer"];

export default function LogicSandbox() {
  const { language, student, sessionId, gameFeedback, setGameFeedback, setCurrentStage } = useLearning();
  const [index, setIndex] = useState(0);
  const [timeLeft, setTimeLeft] = useState(12);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [lastFeedback, setLastFeedback] = useState("");
  const [challengeDone, setChallengeDone] = useState(false);
  const [selectedSensors, setSelectedSensors] = useState<string[]>([]);
  const [scenario, setScenario] = useState("smart-classroom-1");
  const challenge = CHALLENGES[index];
  const progressPct = useMemo(() => Math.round(((index + 1) / CHALLENGES.length) * 100), [index]);
  const doneAllChallenges = index >= CHALLENGES.length - 1 && challengeDone;

  useEffect(() => {
    if (challengeDone || doneAllChallenges) {
      return;
    }
    if (timeLeft <= 0) {
      setLastFeedback(language === "hinglish" ? "Time up. Next one!" : "Time up. Next one!");
      setStreak(0);
      setChallengeDone(true);
      return;
    }
    const timer = window.setTimeout(() => setTimeLeft((previous) => previous - 1), 1000);
    return () => window.clearTimeout(timer);
  }, [timeLeft, challengeDone, doneAllChallenges, language]);

  function submitChoice(choice: "AI" | "Automation") {
    if (challengeDone) {
      return;
    }
    const correct = choice === challenge.answer;
    if (correct) {
      setScore((previous) => previous + 10 + streak * 2);
      setStreak((previous) => previous + 1);
    } else {
      setStreak(0);
    }
    const clue = language === "hinglish" ? challenge.clueHi : challenge.clueEn;
    setLastFeedback(`${correct ? "Correct" : "Not quite"}. ${clue}`);
    setChallengeDone(true);
  }

  function nextChallenge() {
    if (index < CHALLENGES.length - 1) {
      setIndex((previous) => previous + 1);
      setTimeLeft(12);
      setChallengeDone(false);
      setLastFeedback("");
    }
  }

  function toggleSensor(sensor: string) {
    setSelectedSensors((previous) =>
      previous.includes(sensor) ? previous.filter((item) => item !== sensor) : [...previous, sensor]
    );
  }

  async function submitFinalGame() {
    if (!student) {
      return;
    }
    const feedback = await submitGame(student.student_id, sessionId || undefined, scenario, selectedSensors, language);
    setGameFeedback(feedback);
  }

  async function continueToAfterAssessment() {
    if (!student) {
      return;
    }
    setGameFeedback(null);
    await updateProgress(student.student_id, "after_assessment");
    setCurrentStage("after_assessment");
  }

  return (
    <section className="stage-card p-6">
      <h2 className="font-display text-2xl text-white">{t("logicSandboxTitle", language)}</h2>
      <p className="mt-2 text-sm text-white/70">
        {language === "hinglish"
          ? "Rapid-fire challenge: 12 sec me classify karo, streak banao, phir final sensor mission unlock karo."
          : "Rapid-fire challenge: classify within 12 seconds, build a streak, then unlock the final sensor mission."}
      </p>

      <div className="mt-4 rounded-xl border border-white/15 bg-black/20 p-4">
        <div className="mb-3 flex flex-wrap items-center gap-3 text-xs">
          <span className="rounded-full border border-white/20 px-2 py-0.5 text-white/75">Progress {progressPct}%</span>
          <span className="rounded-full border border-white/20 px-2 py-0.5 text-bright-yellow">Score {score}</span>
          <span className="rounded-full border border-white/20 px-2 py-0.5 text-mint">Streak {streak}</span>
          <span className="rounded-full border border-white/20 px-2 py-0.5 text-neon-pink">Time {timeLeft}s</span>
        </div>
        <div className="h-2 w-full overflow-hidden rounded-full bg-white/10">
          <div className="h-full rounded-full bg-gradient-to-r from-electric-blue to-neon-pink" style={{ width: `${progressPct}%` }} />
        </div>
        <p className="mt-4 text-white">{language === "hinglish" ? challenge.textHi : challenge.textEn}</p>
        <div className="mt-3 flex gap-2">
          <button className="rounded-lg bg-neon-pink px-4 py-2 text-sm font-semibold text-white" onClick={() => submitChoice("AI")}>
            AI
          </button>
          <button className="rounded-lg bg-electric-blue px-4 py-2 text-sm font-semibold text-white" onClick={() => submitChoice("Automation")}>
            Automation
          </button>
        </div>
        {lastFeedback ? <p className="mt-3 text-sm text-white/85">{lastFeedback}</p> : null}
        {challengeDone && !doneAllChallenges ? (
          <button className="mt-3 rounded-lg bg-white/10 px-4 py-2 text-sm text-white" onClick={nextChallenge}>
            Next Challenge
          </button>
        ) : null}
      </div>

      {doneAllChallenges ? (
        <div className="mt-4 rounded-xl border border-white/15 bg-black/20 p-4">
          <p className="text-sm text-white/80">
            {language === "hinglish"
              ? "Final mission: scenario choose karo aur AI ko best data dene wale sensors select karo."
              : "Final mission: choose a scenario and select sensors that provide the best AI data."}
          </p>
          <div className="mt-3 grid gap-3">
            <select
              className="rounded-lg border border-white/20 bg-black/20 px-3 py-2 text-white"
              value={scenario}
              onChange={(e) => setScenario(e.target.value)}
            >
              <option value="smart-classroom-1">Smart Classroom</option>
              <option value="traffic-management-1">Traffic Management</option>
            </select>
            <div className="grid gap-2 md:grid-cols-3">
              {SENSOR_OPTIONS.map((sensor) => (
                <button
                  key={sensor}
                  className={`rounded-lg border px-3 py-2 text-sm ${
                    selectedSensors.includes(sensor)
                      ? "border-neon-pink bg-neon-pink/20 text-white"
                      : "border-white/20 bg-black/10 text-white/80"
                  }`}
                  onClick={() => toggleSensor(sensor)}
                >
                  {sensor}
                </button>
              ))}
            </div>
            <button className="rounded-lg bg-neon-pink px-4 py-2 text-sm font-semibold text-white" onClick={submitFinalGame}>
              Submit Mission
            </button>
          </div>
        </div>
      ) : null}

      {gameFeedback ? <FeedbackModal feedback={gameFeedback} language={language} onClose={continueToAfterAssessment} /> : null}
    </section>
  );
}
