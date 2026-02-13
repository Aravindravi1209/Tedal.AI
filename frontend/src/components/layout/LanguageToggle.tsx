import { useLearning } from "../../context/LearningContext";

export default function LanguageToggle() {
  const { language, setLanguage } = useLearning();
  return (
    <div className="inline-flex rounded-lg border border-white/20 bg-white/5 p-1">
      <button
        className={`rounded-md px-3 py-1 text-sm ${language === "english" ? "bg-electric-blue text-white" : "text-white/70"}`}
        onClick={() => setLanguage("english")}
      >
        English
      </button>
      <button
        className={`rounded-md px-3 py-1 text-sm ${language === "hinglish" ? "bg-neon-pink text-white" : "text-white/70"}`}
        onClick={() => setLanguage("hinglish")}
      >
        Hinglish
      </button>
    </div>
  );
}
