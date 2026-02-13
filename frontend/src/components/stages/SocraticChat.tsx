import { useMemo, useState } from "react";
import { fetchChatHistory, sendChat, updateProgress } from "../../api/client";
import { t } from "../../content/copy";
import { useLearning } from "../../context/LearningContext";
import ChatBubble from "../shared/ChatBubble";

type StoryScene = {
  title: string;
  bodyEn: string;
  bodyHi: string;
};

const STORY_SCENES: StoryScene[] = [
  {
    title: "Scene 1: Morning Bell",
    bodyEn: "At 8:00 AM, the bell rings daily using one fixed rule.",
    bodyHi: "Roz 8:00 AM pe bell ek fixed rule se bajti hai."
  },
  {
    title: "Scene 2: Attendance Alert",
    bodyEn: "The app predicts which students might miss class by learning patterns from past records.",
    bodyHi: "App past records se patterns seekh kar predict karta hai kaun class miss kar sakta hai."
  },
  {
    title: "Scene 3: Mentor Check",
    bodyEn: "Can you explain which part is automation and which part is AI?",
    bodyHi: "Kya tum bata sakte ho kaunsa part automation hai aur kaunsa AI?"
  }
];

const STARTERS_EN = [
  "I think bell timing is automation, but prediction is AI. Is that correct?",
  "In traffic systems, when do we need AI instead of fixed rules?",
  "How can I test if a system is truly learning?"
];

const STARTERS_HI = [
  "Mujhe lagta hai bell timing automation hai, prediction AI hai. Sahi?",
  "Traffic systems me fixed rules ke bajay AI kab chahiye hota hai?",
  "Kaise test karein ki system sach me seekh raha hai?"
];

export default function SocraticChat() {
  const { language, student, sessionId, setSessionId, chatHistory, setChatHistory, setCurrentStage } = useLearning();
  const [message, setMessage] = useState("");
  const [inquiryRate, setInquiryRate] = useState(0);
  const [providerUsed, setProviderUsed] = useState("");
  const [masteryScore, setMasteryScore] = useState(0);
  const [outcome, setOutcome] = useState("");
  const [shouldEndChat, setShouldEndChat] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [storyStep, setStoryStep] = useState(0);
  const starters = useMemo(() => (language === "hinglish" ? STARTERS_HI : STARTERS_EN), [language]);

  async function onSend(nextMessage?: string) {
    const finalMessage = (nextMessage ?? message).trim();
    if (!student || !finalMessage) {
      return;
    }
    setLoading(true);
    setError("");
    try {
      const reply = await sendChat(student.student_id, finalMessage, language, sessionId || undefined);
      setSessionId(reply.session_id);
      const history = await fetchChatHistory(reply.session_id);
      setChatHistory(history);
      setInquiryRate(reply.inquiry_rate);
      setProviderUsed(reply.provider_used);
      setMasteryScore(reply.mastery_score);
      setShouldEndChat(reply.should_end_chat);
      setOutcome(language === "hinglish" ? reply.learning_outcome_hi : reply.learning_outcome_en);
      setMessage("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Chat failed");
    } finally {
      setLoading(false);
    }
  }

  async function continueToGame() {
    if (!student) {
      return;
    }
    await updateProgress(student.student_id, "logic_sandbox");
    setCurrentStage("logic_sandbox");
  }

  const scene = STORY_SCENES[storyStep];

  return (
    <section className="stage-card p-6">
      <h2 className="font-display text-2xl text-white">{t("socraticChatTitle", language)}</h2>
      <p className="mt-2 text-sm text-white/70">
        {language === "hinglish"
          ? "Mini story dekhkar explain karo. Mentor tumhari understanding check karega aur ready hone par stage complete karega."
          : "Watch a mini story, explain your thinking, and the mentor will complete this stage once understanding is strong."}
      </p>

      <div className="mt-4 rounded-xl border border-electric-blue/35 bg-black/20 p-4">
        <p className="text-xs uppercase tracking-widest text-white/50">{scene.title}</p>
        <p className="mt-2 text-white">{language === "hinglish" ? scene.bodyHi : scene.bodyEn}</p>
        <div className="mt-3 flex gap-2">
          <button
            className="rounded-md bg-white/10 px-3 py-1 text-xs text-white disabled:opacity-40"
            disabled={storyStep === 0}
            onClick={() => setStoryStep((previous) => Math.max(0, previous - 1))}
          >
            Previous Scene
          </button>
          <button
            className="rounded-md bg-electric-blue/30 px-3 py-1 text-xs text-white disabled:opacity-40"
            disabled={storyStep === STORY_SCENES.length - 1}
            onClick={() => setStoryStep((previous) => Math.min(STORY_SCENES.length - 1, previous + 1))}
          >
            Next Scene
          </button>
        </div>
      </div>

      <div className="mt-3 flex flex-wrap gap-2">
        {starters.map((starter) => (
          <button
            key={starter}
            className="rounded-full border border-electric-blue/40 bg-electric-blue/10 px-3 py-1 text-xs text-white"
            onClick={() => onSend(starter)}
            disabled={loading}
          >
            {starter}
          </button>
        ))}
      </div>

      <div className="mt-4 flex max-h-72 flex-col gap-2 overflow-y-auto rounded-xl border border-white/15 bg-black/20 p-3">
        {chatHistory.length === 0 ? (
          <p className="text-sm text-white/60">
            {language === "hinglish"
              ? "Scene padhkar starter prompt ya apna message bhejo."
              : "Read a scene, then send a starter prompt or your own message."}
          </p>
        ) : (
          chatHistory.map((item, index) => <ChatBubble key={`${item.created_at}-${index}`} role={item.role} content={item.content} />)
        )}
      </div>

      <div className="mt-4 flex flex-col gap-2 md:flex-row">
        <input
          className="w-full rounded-lg border border-white/20 bg-black/20 px-3 py-2 text-white"
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              void onSend();
            }
          }}
          placeholder={language === "hinglish" ? "Apna reasoning likho..." : "Write your reasoning..."}
        />
        <button className="rounded-lg bg-neon-pink px-4 py-2 text-sm font-semibold text-white" onClick={() => onSend()} disabled={loading}>
          {loading ? "..." : "Send"}
        </button>
      </div>

      <div className="mt-3 grid gap-2 rounded-xl border border-white/15 bg-black/20 p-3 text-sm text-white/85 md:grid-cols-4">
        <p>Inquiry Rate: {inquiryRate}</p>
        <p>Mastery: {Math.round(masteryScore * 100)}%</p>
        <p>AI Mode: {providerUsed || "not started"}</p>
        <p>{shouldEndChat ? "Mission: Complete" : "Mission: In Progress"}</p>
      </div>

      {outcome ? (
        <div className={`mt-3 rounded-xl border p-3 text-sm ${shouldEndChat ? "border-mint/40 bg-mint/10 text-mint" : "border-white/20 bg-white/5 text-white/85"}`}>
          {outcome}
        </div>
      ) : null}

      {error ? <p className="mt-2 text-sm text-red-300">{error}</p> : null}

      <div className="mt-3 flex gap-2">
        <button
          className="rounded-lg bg-electric-blue px-4 py-2 text-sm font-semibold text-white disabled:opacity-50"
          onClick={continueToGame}
          disabled={!shouldEndChat}
        >
          {shouldEndChat ? t("nextStage", language) : language === "hinglish" ? "Understanding unlock hone do" : "Unlock after understanding"}
        </button>
        {shouldEndChat ? null : (
          <button className="rounded-lg bg-white/10 px-4 py-2 text-sm font-semibold text-white" onClick={continueToGame}>
            {language === "hinglish" ? "Skip (teacher mode)" : "Skip (teacher mode)"}
          </button>
        )}
      </div>
    </section>
  );
}
