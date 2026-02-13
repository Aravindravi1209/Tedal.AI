import type { Language } from "../../types";

type Props = {
  id: string;
  textEn: string;
  textHi: string;
  optionsEn: string[];
  optionsHi: string[];
  selected?: number;
  language: Language;
  onSelect: (index: number) => void;
};

export default function QuestionCard({
  id,
  textEn,
  textHi,
  optionsEn,
  optionsHi,
  selected,
  language,
  onSelect
}: Props) {
  const question = language === "hinglish" ? textHi : textEn;
  const options = language === "hinglish" ? optionsHi : optionsEn;
  return (
    <div className="rounded-xl border border-white/20 bg-gradient-to-b from-white/10 to-white/5 p-4">
      <p className="inline-flex rounded-full border border-bright-yellow/40 bg-bright-yellow/10 px-2 py-0.5 text-xs font-semibold text-bright-yellow">
        {id.toUpperCase()}
      </p>
      <p className="mt-2 text-white">{question}</p>
      <div className="mt-3 grid gap-2">
        {options.map((option, index) => (
          <button
            key={`${id}-${index}`}
            className={`rounded-lg border px-3 py-2 text-left text-sm ${
              selected === index
                ? "border-neon-pink bg-neon-pink/25 text-white shadow-glow"
                : "border-white/20 bg-black/10 text-white/85 hover:border-electric-blue/50"
            }`}
            onClick={() => onSelect(index)}
          >
            <span className="mr-2 inline-flex h-5 w-5 items-center justify-center rounded-full border border-white/20 text-[11px]">
              {String.fromCharCode(65 + index)}
            </span>
            {option}
          </button>
        ))}
      </div>
    </div>
  );
}
