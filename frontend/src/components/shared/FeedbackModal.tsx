import type { GameFeedback, Language } from "../../types";

export default function FeedbackModal({ feedback, language, onClose }: { feedback: GameFeedback; language: Language; onClose: () => void }) {
  return (
    <div className="fixed inset-0 z-10 grid place-items-center bg-black/70 p-4">
      <div className="w-full max-w-md rounded-2xl border border-electric-blue/40 bg-desi-panel p-6 shadow-glow">
        <h3 className="font-display text-xl text-bright-yellow">Game Feedback</h3>
        <p className="mt-2 text-white/80">Score: {feedback.score}%</p>
        <p className="mt-3 text-sm text-white">{language === "hinglish" ? feedback.feedback_hi : feedback.feedback_en}</p>
        <button className="mt-4 rounded-lg bg-neon-pink px-4 py-2 text-sm font-semibold text-white" onClick={onClose}>
          Continue
        </button>
      </div>
    </div>
  );
}
