// 前後端共用的面試資料型別

/** 使用者自備的 OpenAI API Key 透過這個 header 傳給 /interview */
export const API_KEY_HEADER = "x-openai-api-key";

export const MIN_QUESTIONS = 1;
export const MAX_QUESTIONS = 10;
export const DEFAULT_QUESTIONS = 3;

export type Role = "interviewer" | "candidate";

export interface Message {
  role: Role;
  content: string;
}

export interface InterviewRequest {
  jobDescription: string;
  totalQuestions: number;
  history: Message[];
}

export interface QuestionFeedback {
  question: string;
  score: number; // 1–10
  feedback: string;
  betterAnswer: string; // 較好的回答示範
}

export interface DimensionScore {
  score: number; // 0–100
  comment: string;
}

export interface Dimensions {
  technicalDepth: DimensionScore; // 技術深度
  communication: DimensionScore; // 溝通與表達能力
  initiative: DimensionScore; // 主動性和創意
}

export const DIMENSION_LABELS: Record<keyof Dimensions, string> = {
  technicalDepth: "技術深度",
  communication: "溝通與表達能力",
  initiative: "主動性和創意",
};

export interface Evaluation {
  overallScore: number; // 0–100
  summary: string;
  dimensions: Dimensions;
  perQuestion: QuestionFeedback[];
  strengths: string[];
  improvements: string[];
}

export type InterviewResponse =
  | {
      type: "question";
      question: string;
      questionNumber: number;
      totalQuestions: number;
    }
  | { type: "evaluation"; evaluation: Evaluation };
