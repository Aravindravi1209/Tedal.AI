import type { Language } from "../types";

type LocalizedText = {
  english: string;
  hinglish: string;
};

export const textMap: Record<string, LocalizedText> = {
  appTitle: { english: "Tedal.ai", hinglish: "Tedal.ai" },
  moduleTitle: { english: "Module 1: Automation vs AI", hinglish: "Module 1: Automation vs AI" },
  setupPrompt: {
    english: "Let us set up your learning journey.",
    hinglish: "Chalo tumhari learning journey set karte hain."
  },
  startLearning: { english: "Start Learning", hinglish: "Learning Start Karo" },
  beforeAssessmentTitle: { english: "Before Assessment", hinglish: "Pehle Wala Assessment" },
  afterAssessmentTitle: { english: "After Assessment", hinglish: "Baad Wala Assessment" },
  submitAssessment: { english: "Submit Assessment", hinglish: "Assessment Submit Karo" },
  socraticChatTitle: { english: "Socratic Mentor Chat", hinglish: "Socratic Mentor Chat" },
  logicSandboxTitle: { english: "Logic Sandbox Game", hinglish: "Logic Sandbox Game" },
  resultsTitle: { english: "Learning Results", hinglish: "Learning Results" },
  nextStage: { english: "Move to Next Stage", hinglish: "Next Stage Pe Jao" }
};

export function t(key: keyof typeof textMap, language: Language): string {
  return textMap[key][language];
}
