import { createContext, useContext, useMemo, useState } from "react";
import type { AssessmentComparison, ChatHistoryItem, GameFeedback, Language, StageInfo, StageKey, StudentProfile } from "../types";

type LearningContextValue = {
  language: Language;
  setLanguage: (value: Language) => void;
  student: StudentProfile | null;
  setStudent: (value: StudentProfile | null) => void;
  stages: StageInfo[];
  setStages: (value: StageInfo[]) => void;
  currentStage: StageKey;
  setCurrentStage: (value: StageKey) => void;
  sessionId: string;
  setSessionId: (value: string) => void;
  beforeAnswers: Record<string, number>;
  setBeforeAnswers: (value: Record<string, number>) => void;
  afterAnswers: Record<string, number>;
  setAfterAnswers: (value: Record<string, number>) => void;
  chatHistory: ChatHistoryItem[];
  setChatHistory: (value: ChatHistoryItem[]) => void;
  gameFeedback: GameFeedback | null;
  setGameFeedback: (value: GameFeedback | null) => void;
  comparison: AssessmentComparison | null;
  setComparison: (value: AssessmentComparison | null) => void;
};

const LearningContext = createContext<LearningContextValue | undefined>(undefined);

export function LearningProvider({ children }: { children: React.ReactNode }) {
  const [language, setLanguage] = useState<Language>("english");
  const [student, setStudent] = useState<StudentProfile | null>(null);
  const [stages, setStages] = useState<StageInfo[]>([]);
  const [currentStage, setCurrentStage] = useState<StageKey>("welcome");
  const [sessionId, setSessionId] = useState<string>("");
  const [beforeAnswers, setBeforeAnswers] = useState<Record<string, number>>({});
  const [afterAnswers, setAfterAnswers] = useState<Record<string, number>>({});
  const [chatHistory, setChatHistory] = useState<ChatHistoryItem[]>([]);
  const [gameFeedback, setGameFeedback] = useState<GameFeedback | null>(null);
  const [comparison, setComparison] = useState<AssessmentComparison | null>(null);

  const value = useMemo(
    () => ({
      language,
      setLanguage,
      student,
      setStudent,
      stages,
      setStages,
      currentStage,
      setCurrentStage,
      sessionId,
      setSessionId,
      beforeAnswers,
      setBeforeAnswers,
      afterAnswers,
      setAfterAnswers,
      chatHistory,
      setChatHistory,
      gameFeedback,
      setGameFeedback,
      comparison,
      setComparison
    }),
    [language, student, stages, currentStage, sessionId, beforeAnswers, afterAnswers, chatHistory, gameFeedback, comparison]
  );

  return <LearningContext.Provider value={value}>{children}</LearningContext.Provider>;
}

export function useLearning() {
  const context = useContext(LearningContext);
  if (!context) {
    throw new Error("useLearning must be used inside LearningProvider");
  }
  return context;
}
