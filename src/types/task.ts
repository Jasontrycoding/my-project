/** 任务重置频率 */
export type Frequency = 'daily' | 'every3days' | 'weekly' | 'yearly';

/** 频率显示文案 */
export const FREQUENCY_LABELS: Record<Frequency, string> = {
  daily: '每天',
  every3days: '每三天',
  weekly: '每周',
  yearly: '每年',
};

/** 频率对应的天数周期（用于计算） */
export const FREQUENCY_DAYS: Record<Frequency, number> = {
  daily: 1,
  every3days: 3,
  weekly: 7,
  yearly: 365,
};

/** 恋爱任务 */
export interface Task {
  id: string;
  title: string;
  emoji: string;
  frequency: Frequency;
  /** 最近完成日期 "YYYY-MM-DD"，null 表示从未完成 */
  completedAt: string | null;
  /** 创建日期 "YYYY-MM-DD"，作为周期锚点 */
  createdAt: string;
}
