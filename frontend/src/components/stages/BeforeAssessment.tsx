import { submitAssessment, updateProgress } from "../../api/client";
import { t } from "../../content/copy";
import { assessmentQuestions } from "../../content/questions";
import { useLearning } from "../../context/LearningContext";
import QuestionCard from "../shared/QuestionCard";

export default function BeforeAssessment() {
  const { language, student, beforeAnswers, setBeforeAnswers, setCurrentStage } = useLearning();

  async function submit() {
    if (!student) {
      return;
    }
    await submitAssessment("before", student.student_id, beforeAnswers, language);
    await updateProgress(student.student_id, "socratic_chat");
    setCurrentStage("socratic_chat");
  }

  return (
    <section className="stage-card p-6">
      <h2 className="font-display text-2xl text-white">{t("beforeAssessmentTitle", language)}</h2>
      <p className="mt-2 text-sm text-white/70">
        {language === "hinglish"
          ? "Mission Brief: guess mat karo, real-world example soch kar answer do."
          : "Mission Brief: avoid guessing, answer with real-world logic."}
      </p>
      <div className="mt-4 grid gap-4">
        {assessmentQuestions.map((question) => (
          <QuestionCard
            key={question.id}
            id={question.id}
            textEn={question.text_en}
            textHi={question.text_hi}
            optionsEn={question.options_en}
            optionsHi={question.options_hi}
            selected={beforeAnswers[question.id]}
            language={language}
            onSelect={(index) => setBeforeAnswers({ ...beforeAnswers, [question.id]: index })}
          />
        ))}
      </div>
      <button className="mt-4 rounded-lg bg-electric-blue px-4 py-2 text-sm font-semibold text-white shadow-glow" onClick={submit}>
        {t("submitAssessment", language)}
      </button>
    </section>
  );
}
