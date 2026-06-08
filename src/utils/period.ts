import { Task, Frequency, FREQUENCY_DAYS } from '../types/task';

/**
 * 获取今天的日期字符串 "YYYY-MM-DD"
 */
export function getToday(): string {
  const d = new Date();
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}

/**
 * 计算两个 "YYYY-MM-DD" 日期之间的天数差 (a - b)
 */
export function dateDiffInDays(a: string, b: string): number {
  const da = new Date(a + 'T00:00:00');
  const db = new Date(b + 'T00:00:00');
  return Math.floor((da.getTime() - db.getTime()) / (1000 * 60 * 60 * 24));
}

/**
 * 日期加 N 天，返回 "YYYY-MM-DD"
 */
export function addDays(date: string, n: number): string {
  const d = new Date(date + 'T00:00:00');
  d.setDate(d.getDate() + n);
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}

/**
 * 判断任务在当前周期是否已完成
 *
 * 规则：
 * - daily:   completedAt === today
 * - every3days: completedAt 落在以 createdAt 为起点的当前 3 天窗口内
 * - weekly:  completedAt 落在以 createdAt 为起点的当前 7 天窗口内
 * - yearly:  completedAt 的年份 === today 的年份
 */
export function isTaskCompleted(task: Task, today?: string): boolean {
  const t = today || getToday();
  if (!task.completedAt) return false;

  switch (task.frequency) {
    case 'daily':
      return task.completedAt === t;

    case 'every3days':
    case 'weekly': {
      const periodDays = FREQUENCY_DAYS[task.frequency];
      return isInCurrentWindow(task.completedAt, task.createdAt, t, periodDays);
    }

    case 'yearly': {
      // completedAt 的年份 === 今年的年份
      return task.completedAt.slice(0, 4) === t.slice(0, 4);
    }

    default:
      return false;
  }
}

/**
 * 计算以 createdAt 为起点的每 N 天窗口中，givenDate 和 today 是否在同一窗口
 */
function isInCurrentWindow(
  givenDate: string,
  createdAt: string,
  today: string,
  periodDays: number,
): boolean {
  const diff = dateDiffInDays(today, createdAt);
  const windowIndex = Math.floor(diff / periodDays);
  const windowStart = addDays(createdAt, windowIndex * periodDays);
  const windowEnd = addDays(windowStart, periodDays - 1);

  return givenDate >= windowStart && givenDate <= windowEnd;
}

/**
 * 获取当前周期的剩余天数（含今天）
 * 返回 0 表示今天就是最后一天
 */
export function getRemainingDays(task: Task, today?: string): number {
  const t = today || getToday();

  switch (task.frequency) {
    case 'daily':
      return 1;

    case 'every3days':
    case 'weekly': {
      const periodDays = FREQUENCY_DAYS[task.frequency];
      const diff = dateDiffInDays(t, task.createdAt);
      const windowIndex = Math.floor(diff / periodDays);
      const windowEnd = addDays(task.createdAt, (windowIndex + 1) * periodDays - 1);
      return dateDiffInDays(windowEnd, t) + 1; // +1 含今天
    }

    case 'yearly': {
      const year = parseInt(t.slice(0, 4), 10);
      const yearEnd = `${year}-12-31`;
      return dateDiffInDays(yearEnd, t) + 1;
    }

    default:
      return 0;
  }
}

/**
 * 获取频率对应的天数间隔（用于 UI 显示）
 */
export function getFrequencyInterval(frequency: Frequency): string {
  switch (frequency) {
    case 'daily':
      return '1天';
    case 'every3days':
      return '3天';
    case 'weekly':
      return '7天';
    case 'yearly':
      return '365天';
  }
}
