import axios from "axios";
import type {
  AssessmentComparison,
  AssessmentResult,
  ChatHistoryItem,
  ChatResponse,
  GameFeedback,
  Language,
  StageInfo,
  StageKey,
  StudentProfile
} from "../types";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || "http://localhost:8000",
  headers: { "Content-Type": "application/json" }
});

export async function createStudent(name: string, language: Language): Promise<StudentProfile> {
  const { data } = await api.post<StudentProfile>("/api/users", {
    name,
    grade: 6,
    language_preference: language
  });
  return data;
}

export async function fetchStages(): Promise<StageInfo[]> {
  const { data } = await api.get<StageInfo[]>("/api/stages");
  return data;
}

export async function updateProgress(studentId: string, stage: StageKey): Promise<void> {
  await api.post("/api/progress", { student_id: studentId, stage, completed: true });
}

export async function submitAssessment(
  type: "before" | "after",
  studentId: string,
  answers: Record<string, number>,
  language: Language
): Promise<AssessmentResult> {
  const { data } = await api.post<AssessmentResult>(`/api/assessment/${type}`, {
    student_id: studentId,
    answers,
    language
  });
  return data;
}

export async function fetchAssessmentResults(studentId: string): Promise<AssessmentComparison> {
  const { data } = await api.get<AssessmentComparison>(`/api/assessment/results/${studentId}`);
  return data;
}

export async function sendChat(studentId: string, message: string, language: Language, sessionId?: string): Promise<ChatResponse> {
  const { data } = await api.post<ChatResponse>("/api/chat", {
    student_id: studentId,
    session_id: sessionId,
    message,
    language
  });
  return data;
}

export async function fetchChatHistory(sessionId: string): Promise<ChatHistoryItem[]> {
  const { data } = await api.get<{ session_id: string; messages: ChatHistoryItem[] }>(`/api/chat/history/${sessionId}`);
  return data.messages;
}

export async function submitGame(
  studentId: string,
  sessionId: string | undefined,
  scenarioId: string,
  selectedSensors: string[],
  language: Language
): Promise<GameFeedback> {
  const { data } = await api.post<GameFeedback>("/api/game/submit", {
    student_id: studentId,
    session_id: sessionId,
    scenario_id: scenarioId,
    selected_sensors: selectedSensors,
    language
  });
  return data;
}

export async function getGameFeedback(studentId: string, sessionId: string): Promise<GameFeedback> {
  const { data } = await api.get<GameFeedback>("/api/game/feedback", { params: { student_id: studentId, session_id: sessionId } });
  return data;
}
