export interface SessionRow {
  id: string;
  name: string;
  context_usage: number;
  input_tokens: number;
  output_tokens: number;
  cached_tokens: number;
  total_tokens: number;
  message_count: number;
  status: string;
  health_score: number;
  created_at: number;
  updated_at: number;
}

export interface UsageHistoryRow {
  id: string;
  session_id: string;
  context_usage: number;
  input_tokens: number;
  output_tokens: number;
  cached_tokens: number;
  total_tokens: number;
  created_at: number;
}

export interface RecommendationRow {
  id: string;
  session_id: string;
  level: string;
  message: string;
  created_at: number;
}

export interface SummaryRow {
  id: string;
  session_id: string;
  summary: string;
  continuation_prompt: string;
  important_files: string;
  pending_tasks: string;
  created_at: number;
}

export interface NotificationRow {
  id: string;
  session_id: string;
  type: string;
  message: string;
  is_read: number;
  created_at: number;
}

export interface SettingRow {
  id: string;
  key: string;
  value: string;
  updated_at: number;
}

