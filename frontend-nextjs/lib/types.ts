export type LearningMode = 'learn' | 'practice' | 'revise';

export type SubjectType = 'math' | 'physics' | 'chemistry' | 'biology' | 'cs' | 'general';

export type AnswerLevel = 'school' | 'jee' | 'advanced';

export type AnswerStyle = 'simple' | 'detailed' | 'exam';

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp: number;
  mode?: LearningMode;
  subject?: SubjectType;
  /** Reference image topics detected for this answer. */
  imageQueries?: string[];
  /** Expressions to plot alongside this answer. */
  graphExprs?: string[];
  /** For role 'system': error details, and whether retrying can help. */
  error?: { code: string; retryable: boolean };
}

export interface BackendStatus {
  isAvailable: boolean;
  isWakingUp: boolean;
  message: string;
}
