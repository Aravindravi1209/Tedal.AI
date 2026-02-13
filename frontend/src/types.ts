export type Language = "english" | "hinglish";
export type StageKey = "welcome" | "before_assessment" | "socratic_chat" | "logic_sandbox" | "after_assessment";

export type StudentProfile = {
  student_id: string;
  name: string;
  grade: number;
  language_preference: Language;
  current_stage: StageKey;
  completed_stages: StageKey[];
  inquiry_rate: number;
};

export type StageInfo = {
  id: StageKey;
  order: number;
  title_en: string;
  title_hi: string;
  description_en: string;
  description_hi: string;
};

export type ChatHistoryItem = {
  role: "student" | "mentor";
  content: string;
  language: Language;
  created_at: string;
};

export type AssessmentResult = {
  student_id: string;
  assessment_type: "before" | "after";
  score: number;
  total: number;
};

export type AssessmentComparison = {
  student_id: string;
  before_score: number;
  after_score: number;
  improvement: number;
  inquiry_rate: number;
  engagement_score: number;
  summary_en: string;
  summary_hi: string;
};

export type ChatResponse = {
  session_id: string;
  mentor_reply: string;
  inquiry_rate: number;
  student_question_count: number;
  response_depth: number;
  provider_used: string;
  mastery_score: number;
  should_end_chat: boolean;
  learning_outcome_en: string;
  learning_outcome_hi: string;
};

export type GameFeedback = {
  student_id: string;
  session_id: string;
  scenario_id: string;
  score: number;
  feedback_en: string;
  feedback_hi: string;
};
