import { fetchAssessmentResults, submitAssessment, updateProgress } from "../../api/client";
import { t } from "../../content/copy";
import { assessmentQuestions } from "../../content/questions";
import { useLearning } from "../../context/LearningContext";
import QuestionCard from "../shared/QuestionCard";
import { useState } from "react";

export default function AfterAssessment() {
  const { language, student, afterAnswers, setAfterAnswers, setComparison, setCurrentStage } = useLearning();
  const [showAnswerKey, setShowAnswerKey] = useState(false);

  async function submit() {
    if (!student) {
      return;
    }
    await submitAssessment("after", student.student_id, afterAnswers, language);
    const comparison = await fetchAssessmentResults(student.student_id);
    setComparison(comparison);
    await updateProgress(student.student_id, "after_assessment");
    setCurrentStage("after_assessment");
    setShowAnswerKey(true);
  }

  return (
    <section className="stage-card p-6">
      <h2 className="font-display text-2xl text-white">{t("afterAssessmentTitle", language)}</h2>
      <p className="mt-2 text-sm text-white/70">
        {language === "hinglish"
          ? "Final Checkpoint: ab dekho kitni clear understanding bani."
          : "Final Checkpoint: measure how clearly you now understand AI vs automation."}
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
            selected={afterAnswers[question.id]}
            language={language}
            onSelect={(index) => setAfterAnswers({ ...afterAnswers, [question.id]: index })}
          />
        ))}
      </div>
      <button className="mt-4 rounded-lg bg-electric-blue px-4 py-2 text-sm font-semibold text-white shadow-glow" onClick={submit}>
        {t("submitAssessment", language)}
      </button>
      {showAnswerKey ? (
        <div className="mt-4 rounded-xl border border-mint/30 bg-mint/10 p-4">
          <h3 className="font-display text-lg text-mint">
            {language === "hinglish" ? "Answer Key" : "Answer Key"}
          </h3>
          <div className="mt-3 grid gap-2 text-sm">
            {assessmentQuestions.map((question) => {
              const options = language === "hinglish" ? question.options_hi : question.options_en;
              const correct = options[question.answer_index];
              const selected = typeof afterAnswers[question.id] === "number" ? options[afterAnswers[question.id]] : "-";
              const isCorrect = afterAnswers[question.id] === question.answer_index;
              return (
                <div key={`key-${question.id}`} className="rounded-lg border border-white/15 bg-black/20 p-3">
                  <p className="text-white/85">{question.id.toUpperCase()}</p>
                  <p className="text-white/70">
                    {language === "hinglish" ? "Your answer" : "Your answer"}: {selected}
                  </p>
                  <p className={isCorrect ? "text-mint" : "text-bright-yellow"}>
                    {language === "hinglish" ? "Correct answer" : "Correct answer"}: {correct}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      ) : null}
    </section>
  );
}
