export interface AnalysisResult {
  emotion: string;
  techniques: string[];
  risk_score: number;
  why_it_works: string;
  recommended_action: string;
  context_classification?: string; // Optional context provided by AI
}

export enum AnalysisStatus {
  IDLE = 'IDLE',
  ANALYZING = 'ANALYZING',
  COMPLETED = 'COMPLETED',
  ERROR = 'ERROR'
}

export interface HistoryItem {
  id: string;
  excerpt: string;
  timestamp: number;
  score: number;
}