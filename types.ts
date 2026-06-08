export interface AnalysisResult {
  emotion: string;
  techniques: string[];
  risk_score: number;
  ai_intensity_score: number;
  ai_artifacts: string[];
  ai_confidence: 'low' | 'medium' | 'high';
  why_it_works: string;
  recommended_action: string;
  context_classification?: string;
  media_type?: 'text' | 'image' | 'multimodal';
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